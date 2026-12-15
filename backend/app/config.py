from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "VIDYON API"
    environment: str = "development"
    secret_key: str = "development-only-change-me"
    access_token_expire_minutes: int = 60 * 24 * 7
    database_url: str = "sqlite:///./vidyon.db"
    frontend_origins: str = "http://localhost:5500,http://127.0.0.1:5500"
    upload_dir: str = "./uploads"
    media_dir: str = "./media"
    max_upload_size_mb: int = 1024
    ffmpeg_preset: str = "veryfast"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.frontend_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
