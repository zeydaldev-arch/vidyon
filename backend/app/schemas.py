from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=40, pattern=r"^[a-zA-Z0-9_.-]+$")
    email: EmailStr
    password: str = Field(min_length=10, max_length=128)


class UserPublic(BaseModel):
    id: int
    username: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class VideoPublic(BaseModel):
    id: int
    owner_id: int
    title: str
    description: str
    category: str
    status: str
    views: int
    created_at: datetime
    hls_url: str | None = None


class VideoCreate(BaseModel):
    title: str = Field(min_length=3, max_length=180)
    description: str = Field(default="", max_length=5000)
    category: str = Field(default="Diğer", max_length=60)


class CommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=1000)


class CommentPublic(BaseModel):
    id: int
    video_id: int
    user_id: int
    body: str
    created_at: datetime
    username: str
