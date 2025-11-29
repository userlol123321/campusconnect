from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import uuid
from ..database import get_db
from ..models import User, Voiceover
from ..schemas.voiceover import VoiceoverCreate, VoiceoverResponse, VoiceoverUpdate
from ..services.auth import get_current_user

router = APIRouter(prefix="/api/voiceovers", tags=["Voiceovers"])

UPLOAD_DIR = "uploads/voiceovers"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/", response_model=VoiceoverResponse, status_code=status.HTTP_201_CREATED)
async def upload_voiceover(
    title: str = Form(...),
    description: Optional[str] = Form(None),
    visibility: str = Form("university"),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.content_type.startswith("audio/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an audio file"
        )
    
    file_extension = file.filename.split(".")[-1] if "." in file.filename else "mp3"
    unique_filename = f"{uuid.uuid4()}.{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    voiceover = Voiceover(
        title=title,
        description=description,
        file_url=file_path,
        visibility=visibility,
        creator_id=current_user.id
    )
    
    db.add(voiceover)
    db.commit()
    db.refresh(voiceover)
    
    return voiceover


@router.get("/", response_model=List[VoiceoverResponse])
async def get_voiceovers(
    visibility: str = None,
    university_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Voiceover)
    
    if university_only:
        query = query.join(User).filter(
            User.university_domain == current_user.university_domain,
            Voiceover.visibility.in_(["public", "university"])
        )
    else:
        query = query.join(User).filter(
            (Voiceover.visibility == "public") |
            (
                (Voiceover.visibility == "university") &
                (User.university_domain == current_user.university_domain)
            ) |
            (Voiceover.creator_id == current_user.id)
        )
    
    if visibility:
        query = query.filter(Voiceover.visibility == visibility)
    
    voiceovers = query.order_by(Voiceover.created_at.desc()).all()
    
    return voiceovers


@router.get("/my-voiceovers", response_model=List[VoiceoverResponse])
async def get_my_voiceovers(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    voiceovers = db.query(Voiceover).filter(
        Voiceover.creator_id == current_user.id
    ).order_by(Voiceover.created_at.desc()).all()
    
    return voiceovers


@router.get("/{voiceover_id}", response_model=VoiceoverResponse)
async def get_voiceover(
    voiceover_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    voiceover = db.query(Voiceover).filter(Voiceover.id == voiceover_id).first()
    
    if not voiceover:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Voiceover not found"
        )
    
    creator = db.query(User).filter(User.id == voiceover.creator_id).first()
    
    if voiceover.visibility == "private" and voiceover.creator_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This voiceover is private"
        )
    
    if voiceover.visibility == "university" and creator.university_domain != current_user.university_domain:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This voiceover is only available to users from the same university"
        )
    
    return voiceover


@router.get("/{voiceover_id}/download")
async def download_voiceover(
    voiceover_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    voiceover = db.query(Voiceover).filter(Voiceover.id == voiceover_id).first()
    
    if not voiceover:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Voiceover not found"
        )
    
    creator = db.query(User).filter(User.id == voiceover.creator_id).first()
    
    if voiceover.visibility == "private" and voiceover.creator_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This voiceover is private"
        )
    
    if voiceover.visibility == "university" and creator.university_domain != current_user.university_domain:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This voiceover is only available to users from the same university"
        )
    
    if not os.path.exists(voiceover.file_url):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    return FileResponse(
        voiceover.file_url,
        filename=f"{voiceover.title}.{voiceover.file_url.split('.')[-1]}",
        media_type="audio/mpeg"
    )


@router.put("/{voiceover_id}", response_model=VoiceoverResponse)
async def update_voiceover(
    voiceover_id: int,
    update_data: VoiceoverUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    voiceover = db.query(Voiceover).filter(
        Voiceover.id == voiceover_id,
        Voiceover.creator_id == current_user.id
    ).first()
    
    if not voiceover:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Voiceover not found or you don't have permission"
        )
    
    if update_data.title is not None:
        voiceover.title = update_data.title
    if update_data.description is not None:
        voiceover.description = update_data.description
    if update_data.visibility is not None:
        voiceover.visibility = update_data.visibility
    
    db.commit()
    db.refresh(voiceover)
    
    return voiceover


@router.delete("/{voiceover_id}")
async def delete_voiceover(
    voiceover_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    voiceover = db.query(Voiceover).filter(
        Voiceover.id == voiceover_id,
        Voiceover.creator_id == current_user.id
    ).first()
    
    if not voiceover:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Voiceover not found or you don't have permission"
        )
    
    if os.path.exists(voiceover.file_url):
        os.remove(voiceover.file_url)
    
    db.delete(voiceover)
    db.commit()
    
    return {"message": "Voiceover deleted"}
