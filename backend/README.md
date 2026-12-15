# VİDYON API

FastAPI backend for the VİDYON video platform.

## Included

- Email/username registration and login
- Argon2 password hashing and signed JWT access tokens
- PostgreSQL database (SQLite is available for quick local development)
- Authenticated video uploads
- FFmpeg HLS transcoding
- Public video listing and playback playlist URLs
- Authenticated likes and comments
- OpenAPI documentation at `/docs`

## Run with Docker

1. Copy `.env.example` to `.env`.
2. Replace `SECRET_KEY` with a long random value. Change the database password before deployment.
3. From this directory run:

```bash
docker compose up --build
```

4. Open `http://localhost:8000/docs`.

The Compose stack starts PostgreSQL and the API. Uploaded source files and generated HLS media are stored in Docker volumes.

## Run without Docker

Install FFmpeg and PostgreSQL, create a database, then:

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

On Windows PowerShell, copy the environment file with `Copy-Item .env.example .env`.

For a quick local SQLite run, omit DATABASE_URL from the environment; the app defaults to `./vidyon.db`.

## API routes

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | Create account |
| POST | `/api/v1/auth/login` | Login (OAuth2 form: username=email or username, password) |
| GET | `/api/v1/auth/me` | Current account |
| GET | `/api/v1/videos` | List ready videos |
| GET | `/api/v1/videos/{id}` | Video details and increment view |
| POST | `/api/v1/videos/upload` | Authenticated multipart video upload |
| POST | `/api/v1/videos/{id}/like` | Toggle like |
| GET | `/api/v1/videos/{id}/comments` | List comments |
| POST | `/api/v1/videos/{id}/comments` | Add comment |

## Video processing

The API accepts MP4, MOV, M4V, WebM and MKV files. FFmpeg converts uploaded files to HLS VOD playlists under the media volume. The API reports `processing`, `ready` or `failed` status.

## Production checklist

Before public launch, add database migrations, rate limiting, email verification, password reset, moderation/reporting, malware scanning, object storage/CDN, resumable uploads, transcoding workers/queue, observability, backups, TLS, privacy/retention controls and a security review.

The initial implementation stores uploads on local Docker volumes and processes them in the API background task. This is a development foundation, not a horizontally scalable production video pipeline.
