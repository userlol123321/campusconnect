from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ForumCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = None
    skill_focus: Optional[str] = None
    is_private: bool = False


class ForumUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=3, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = None
    skill_focus: Optional[str] = None
    is_private: Optional[bool] = None


class CreatorInfo(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    profile_image: Optional[str] = None
    
    class Config:
        from_attributes = True


class ForumResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    skill_focus: Optional[str] = None
    university_domain: Optional[str] = None
    is_private: bool
    creator_id: int
    created_at: datetime
    member_count: int = 0
    creator: Optional[CreatorInfo] = None
    
    class Config:
        from_attributes = True


class ForumPostCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    content: str = Field(..., min_length=1)


class ForumPostUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=255)
    content: Optional[str] = None


class AuthorInfo(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    profile_image: Optional[str] = None
    
    class Config:
        from_attributes = True


class ForumPostResponse(BaseModel):
    id: int
    title: str
    content: str
    forum_id: int
    author_id: int
    created_at: datetime
    updated_at: datetime
    author: Optional[AuthorInfo] = None
    
    class Config:
        from_attributes = True
