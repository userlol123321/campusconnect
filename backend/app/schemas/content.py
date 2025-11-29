from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ContentIdeaCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    description: Optional[str] = None
    content_type: Optional[str] = None
    target_platform: Optional[str] = None


class ContentIdeaResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    script: Optional[str] = None
    location_suggestions: Optional[str] = None
    content_type: Optional[str] = None
    target_platform: Optional[str] = None
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class ScriptGenerateRequest(BaseModel):
    topic: str = Field(..., min_length=3)
    content_type: str = Field(..., description="Type of content: video, podcast, reel, story, etc.")
    target_platform: str = Field(..., description="Platform: YouTube, Instagram, TikTok, etc.")
    duration: Optional[str] = Field(None, description="Target duration of the content")
    tone: Optional[str] = Field(None, description="Tone: educational, funny, inspirational, etc.")
    target_audience: Optional[str] = Field(None, description="Target audience description")
    additional_notes: Optional[str] = None


class ScriptGenerateResponse(BaseModel):
    script: str
    title_suggestions: List[str]
    hashtag_suggestions: List[str]
    tips: List[str]


class LocationSuggestionRequest(BaseModel):
    content_type: str = Field(..., description="Type of content being created")
    theme: str = Field(..., description="Theme or vibe of the content")
    university_name: Optional[str] = None
    city: Optional[str] = None
    indoor_outdoor: Optional[str] = Field(None, description="Preference: indoor, outdoor, or both")


class LocationSuggestionResponse(BaseModel):
    locations: List[dict]
    tips: List[str]
