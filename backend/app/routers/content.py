from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import User, ContentIdea, Activity
from ..schemas.content import (
    ContentIdeaCreate, ContentIdeaResponse,
    ScriptGenerateRequest, ScriptGenerateResponse,
    LocationSuggestionRequest, LocationSuggestionResponse
)
from ..schemas.activity import ActivityCreate, ActivityResponse, ActivityDetailResponse
from ..services.auth import get_current_user
from ..services.gemini import generate_script, generate_location_suggestions, generate_content_ideas
from ..services.rag import retrieve_context, format_context_for_prompt

router = APIRouter(prefix="/api/content", tags=["Content"])


@router.post("/generate-script", response_model=ScriptGenerateResponse)
async def generate_script_endpoint(
    request: ScriptGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Retrieve relevant context from community (RAG)
    context = retrieve_context(
        db=db,
        query=request.topic,
        university_domain=current_user.university_domain,
        limit=5
    )
    formatted_context = format_context_for_prompt(context)
    
    result = await generate_script(
        topic=request.topic,
        content_type=request.content_type,
        target_platform=request.target_platform,
        duration=request.duration,
        tone=request.tone,
        target_audience=request.target_audience,
        additional_notes=request.additional_notes,
        rag_context=formatted_context
    )
    
    return ScriptGenerateResponse(**result)


@router.post("/location-suggestions", response_model=LocationSuggestionResponse)
async def get_location_suggestions(
    request: LocationSuggestionRequest,
    current_user: User = Depends(get_current_user)
):
    result = await generate_location_suggestions(
        content_type=request.content_type,
        theme=request.theme,
        university_name=request.university_name or current_user.university_name,
        city=request.city,
        indoor_outdoor=request.indoor_outdoor
    )
    
    return LocationSuggestionResponse(**result)


@router.post("/generate-ideas")
async def generate_ideas_endpoint(
    niche: str,
    platform: str,
    trending_topics: str = None,
    count: int = 5,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Retrieve relevant context from community (RAG)
    context = retrieve_context(
        db=db,
        query=niche,
        university_domain=current_user.university_domain,
        limit=5
    )
    formatted_context = format_context_for_prompt(context)
    
    ideas = await generate_content_ideas(
        niche=niche,
        platform=platform,
        trending_topics=trending_topics,
        count=count,
        rag_context=formatted_context
    )
    
    return {"ideas": ideas}


@router.post("/ideas", response_model=ContentIdeaResponse, status_code=status.HTTP_201_CREATED)
async def save_content_idea(
    idea_data: ContentIdeaCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    idea = ContentIdea(
        title=idea_data.title,
        description=idea_data.description,
        content_type=idea_data.content_type,
        target_platform=idea_data.target_platform,
        user_id=current_user.id
    )
    
    db.add(idea)
    db.commit()
    db.refresh(idea)
    
    return idea


@router.get("/ideas", response_model=List[ContentIdeaResponse])
async def get_my_content_ideas(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ideas = db.query(ContentIdea).filter(
        ContentIdea.user_id == current_user.id
    ).order_by(ContentIdea.created_at.desc()).all()
    
    return ideas


@router.get("/ideas/{idea_id}", response_model=ContentIdeaResponse)
async def get_content_idea(
    idea_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    idea = db.query(ContentIdea).filter(
        ContentIdea.id == idea_id,
        ContentIdea.user_id == current_user.id
    ).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content idea not found"
        )
    
    return idea


@router.put("/ideas/{idea_id}", response_model=ContentIdeaResponse)
async def update_content_idea(
    idea_id: int,
    script: str = None,
    location_suggestions: str = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    idea = db.query(ContentIdea).filter(
        ContentIdea.id == idea_id,
        ContentIdea.user_id == current_user.id
    ).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content idea not found"
        )
    
    if script:
        idea.script = script
    if location_suggestions:
        idea.location_suggestions = location_suggestions
    
    db.commit()
    db.refresh(idea)
    
    return idea


@router.delete("/ideas/{idea_id}")
async def delete_content_idea(
    idea_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    idea = db.query(ContentIdea).filter(
        ContentIdea.id == idea_id,
        ContentIdea.user_id == current_user.id
    ).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content idea not found"
        )
    
    db.delete(idea)
    db.commit()
    
    return {"message": "Content idea deleted"}


@router.post("/activity", response_model=ActivityResponse, status_code=status.HTTP_201_CREATED)
async def save_activity(
    activity_data: ActivityCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    activity = Activity(
        user_id=current_user.id,
        activity_type=activity_data.activity_type,
        title=activity_data.title,
        description=activity_data.description,
        content=activity_data.content
    )
    
    db.add(activity)
    db.commit()
    db.refresh(activity)
    
    return activity


@router.get("/activities", response_model=List[ActivityResponse])
async def get_my_activities(
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    activities = db.query(Activity).filter(
        Activity.user_id == current_user.id
    ).order_by(Activity.created_at.desc()).limit(limit).all()
    
    return activities


@router.get("/activities/{activity_id}", response_model=ActivityDetailResponse)
async def get_activity_detail(
    activity_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    activity = db.query(Activity).filter(
        Activity.id == activity_id,
        Activity.user_id == current_user.id
    ).first()
    
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Activity not found"
        )
    
    return activity


@router.delete("/activities/{activity_id}")
async def delete_activity(
    activity_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    activity = db.query(Activity).filter(
        Activity.id == activity_id,
        Activity.user_id == current_user.id
    ).first()
    
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Activity not found"
        )
    
    db.delete(activity)
    db.commit()
    
    return {"message": "Activity deleted successfully"}
