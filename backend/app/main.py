from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from . import models
from .config import settings
from .database import Base, engine
from .routers import auth, videos

Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
Path(settings.media_dir).mkdir(parents=True, exist_ok=True)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="VİDYON API",
    description="VİDYON video platformu için kimlik doğrulama, video ve topluluk API'si.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.mount("/media", StaticFiles(directory=settings.media_dir), name="media")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(videos.router, prefix="/api/v1")


@app.get("/")
def root():
    return {"name": "VİDYON API", "version": "0.1.0", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
