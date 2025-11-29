from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import json


class MessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=5000)
    receiver_id: int


class UserInfo(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    profile_image: Optional[str] = None
    
    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    id: int
    content: str
    sender_id: int
    receiver_id: int
    is_read: bool
    created_at: datetime
    sender: Optional[UserInfo] = None
    receiver: Optional[UserInfo] = None
    
    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat() if v else None
        }


class ConversationResponse(BaseModel):
    user: UserInfo
    last_message: MessageResponse
    unread_count: int
    
    class Config:
        from_attributes = True
