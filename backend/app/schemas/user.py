from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


class SkillBase(BaseModel):
    name: str
    category: Optional[str] = None


class SkillResponse(SkillBase):
    id: int
    
    class Config:
        from_attributes = True


class UserBase(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=100)
    full_name: Optional[str] = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    profile_image: Optional[str] = None
    skills: Optional[List[str]] = None


class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: Optional[str] = None
    bio: Optional[str] = None
    profile_image: Optional[str] = None
    university_domain: str
    university_name: Optional[str] = None
    is_active: bool
    is_verified: bool
    created_at: datetime
    skills: List[SkillResponse] = []
    
    class Config:
        from_attributes = True


class UserPublicResponse(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    bio: Optional[str] = None
    profile_image: Optional[str] = None
    university_name: Optional[str] = None
    skills: List[SkillResponse] = []
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    user_id: Optional[int] = None
