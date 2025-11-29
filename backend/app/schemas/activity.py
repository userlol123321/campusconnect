from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ActivityCreate(BaseModel):
    activity_type: str  # script, location, idea, etc
    title: str
    description: Optional[str] = None
    content: Optional[str] = None


class ActivityResponse(BaseModel):
    id: int
    activity_type: str
    title: str
    description: Optional[str] = None
    content: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


class ActivityDetailResponse(ActivityResponse):
    """Detailed response with full content for viewing"""
    pass
