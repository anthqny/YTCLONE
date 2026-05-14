from sqlmodel import SQLModel
from typing import Optional
from datetime import datetime


class UserCreate(SQLModel):
    username: str
    email: str
    password: str


class UserLogin(SQLModel):
    email: str
    password: str


class UserPublic(SQLModel):
    id: int
    username: str
    email: str
    profile_image: Optional[str] = None


class CategoryCreate(SQLModel):
    name: str


class CategoryPublic(SQLModel):
    id: int
    name: str


class VideoPublic(SQLModel):
    id: int
    title: str
    description: str
    video_url: str
    thumbnail_url: str
    created_at: datetime
    user_id: int
    category_id: int


class CommentCreate(SQLModel):
    content: str
    user_id: int
    video_id: int


class CommentUpdate(SQLModel):
    content: str