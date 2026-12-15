import os
import shutil
import subprocess
import uuid
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import SessionLocal, get_db
from ..dependencies import get_current_user
from ..models import Comment, User, Video, VideoLike
from ..schemas import CommentCreate, CommentPublic, VideoPublic

router = APIRouter(prefix="/videos", tags=["videos"])
ALLOWED_EXTENSIONS = {".mp4", ".mov", ".m4v", ".webm", ".mkv"}
CHUNK_SIZE = 1024 * 1024


def video_to_public(video: Video) -> VideoPublic:
    hls_url = f"/media/{video.id}/index.m3u8" if video.status == "ready" else None
    return VideoPublic(
        id=video.id, owner_id=video.owner_id, title=video.title,
        description=video.description, category=video.category,
        status=video.status, views=video.views, created_at=video.created_at,
        hls_url=hls_url,
    )


def transcode_to_hls(video_id: int, source_path: str):
    media_dir = Path(settings.media_dir) / str(video_id)
    media_dir.mkdir(parents=True, exist_ok=True)
    playlist = media_dir / "index.m3u8"
    segment_pattern = str(media_dir / "segment_%05d.ts")
    command = [
        "ffmpeg", "-y", "-i", source_path,
        "-c:v", "libx264", "-preset", settings.ffmpeg_preset,
        "-c:a", "aac", "-b:a", "128k",
        "-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod",
        "-hls_segment_filename", segment_pattern, str(playlist),
    ]
    db = SessionLocal()
    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=60 * 60 * 6)
        video = db.get(Video, video_id)
        if not video:
            return
        if result.returncode == 0 and playlist.exists():
            video.hls_path = str(playlist)
            video.status = "ready"
        else:
            video.status = "failed"
        db.commit()
    except Exception:
        video = db.get(Video, video_id)
        if video:
            video.status = "failed"
            db.commit()
    finally:
        db.close()


@router.get("", response_model=list[VideoPublic])
def list_videos(skip: int = 0, limit: int = 24, category: str | None = None, db: Session = Depends(get_db)):
    limit = max(1, min(limit, 100))
    query = select(Video).where(Video.status == "ready").order_by(Video.created_at.desc())
    if category:
        query = query.where(Video.category == category)
    videos = db.scalars(query.offset(max(skip, 0)).limit(limit)).all()
    return [video_to_public(video) for video in videos]


@router.get("/{video_id}", response_model=VideoPublic)
def get_video(video_id: int, db: Session = Depends(get_db)):
    video = db.get(Video, video_id)
    if not video or video.status != "ready":
        raise HTTPException(status_code=404, detail="Video bulunamadı veya henüz hazır değil.")
    video.views += 1
    db.commit()
    db.refresh(video)
    return video_to_public(video)


@router.post("/upload", response_model=VideoPublic, status_code=status.HTTP_202_ACCEPTED)
async def upload_video(
    background_tasks: BackgroundTasks,
    title: str = Form(..., min_length=3, max_length=180),
    description: str = Form(""),
    category: str = Form("Diğer"),
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Desteklenmeyen video biçimi.")
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    safe_name = f"{uuid.uuid4().hex}{suffix}"
    destination = upload_dir / safe_name
    size = 0
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    try:
        with destination.open("wb") as output:
            while chunk := await file.read(CHUNK_SIZE):
                size += len(chunk)
                if size > max_bytes:
                    raise HTTPException(status_code=413, detail="Video dosyası izin verilen boyutu aşıyor.")
                output.write(chunk)
    except Exception:
        destination.unlink(missing_ok=True)
        raise
    finally:
        await file.close()

    video = Video(
        owner_id=user.id, title=title.strip(), description=description[:5000],
        category=category[:60], original_filename=(file.filename or "video")[:255],
        source_path=str(destination), status="processing",
    )
    db.add(video)
    db.commit()
    db.refresh(video)
    background_tasks.add_task(transcode_to_hls, video.id, str(destination))
    return video_to_public(video)


@router.post("/{video_id}/like")
def toggle_like(video_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    video = db.get(Video, video_id)
    if not video or video.status != "ready":
        raise HTTPException(status_code=404, detail="Video bulunamadı.")
    existing = db.scalar(select(VideoLike).where(VideoLike.video_id == video_id, VideoLike.user_id == user.id))
    if existing:
        db.delete(existing)
        liked = False
    else:
        db.add(VideoLike(video_id=video_id, user_id=user.id))
        liked = True
    db.commit()
    count = db.scalar(select(func.count(VideoLike.id)).where(VideoLike.video_id == video_id)) or 0
    return {"liked": liked, "like_count": count}


@router.get("/{video_id}/comments", response_model=list[CommentPublic])
def list_comments(video_id: int, db: Session = Depends(get_db)):
    video = db.get(Video, video_id)
    if not video or video.status != "ready":
        raise HTTPException(status_code=404, detail="Video bulunamadı.")
    rows = db.execute(
        select(Comment, User.username)
        .join(User, User.id == Comment.user_id)
        .where(Comment.video_id == video_id)
        .order_by(Comment.created_at.desc())
        .limit(100)
    ).all()
    return [
        CommentPublic(id=comment.id, video_id=comment.video_id, user_id=comment.user_id,
                      body=comment.body, created_at=comment.created_at, username=username)
        for comment, username in rows
    ]


@router.post("/{video_id}/comments", response_model=CommentPublic, status_code=status.HTTP_201_CREATED)
def add_comment(video_id: int, payload: CommentCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    video = db.get(Video, video_id)
    if not video or video.status != "ready":
        raise HTTPException(status_code=404, detail="Video bulunamadı.")
    comment = Comment(video_id=video_id, user_id=user.id, body=payload.body.strip())
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return CommentPublic(
        id=comment.id, video_id=comment.video_id, user_id=comment.user_id,
        body=comment.body, created_at=comment.created_at, username=user.username,
    )
