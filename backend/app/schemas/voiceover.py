from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class VoiceoverCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    description: Optional[str] = None
    duration: Optional[int] = None
    visibility: str = Field(default="university", pattern="^(public|university|private)$")


class VoiceoverUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=255)
    description: Optional[str] = None
    visibility: Optional[str] = Field(None, pattern="^(public|university|private)$")


class CreatorInfo(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    profile_image: Optional[str] = None
    university_name: Optional[str] = None
    
    class Config:
        from_attributes = True


class VoiceoverResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    file_url: str
    duration: Optional[int] = None
    visibility: str
    creator_id: int
    created_at: datetime
    creator: Optional[CreatorInfo] = None
    
    class Config:
        from_attributes = True
