from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class PostCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    content: str = Field(..., min_length=1)
    media_url: Optional[str] = None
    visibility: str = Field(default="university", pattern="^(public|university|private)$")


class PostUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=255)
    content: Optional[str] = None
    media_url: Optional[str] = None
    visibility: Optional[str] = Field(None, pattern="^(public|university|private)$")


class AuthorInfo(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    profile_image: Optional[str] = None
    university_name: Optional[str] = None
    
    class Config:
        from_attributes = True


class PostResponse(BaseModel):
    id: int
    title: str
    content: str
    media_url: Optional[str] = None
    visibility: str
    author_id: int
    created_at: datetime
    updated_at: datetime
    author: Optional[AuthorInfo] = None
    
    class Config:
        from_attributes = True
