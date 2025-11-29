from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import User, Skill
from ..schemas.user import UserResponse, UserUpdate, UserPublicResponse
from ..services.auth import get_current_user

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_profile(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if user_update.full_name is not None:
        current_user.full_name = user_update.full_name
    if user_update.bio is not None:
        current_user.bio = user_update.bio
    if user_update.profile_image is not None:
        current_user.profile_image = user_update.profile_image
    
    if user_update.skills is not None:
        current_user.skills = []
        for skill_name in user_update.skills:
            skill = db.query(Skill).filter(Skill.name == skill_name).first()
            if not skill:
                skill = Skill(name=skill_name)
                db.add(skill)
                db.flush()
            current_user.skills.append(skill)
    
    db.commit()
    db.refresh(current_user)
    
    return current_user


@router.get("/university/members", response_model=List[UserPublicResponse])
async def get_university_members(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    users = db.query(User).filter(
        User.university_domain == current_user.university_domain,
        User.is_active == True,
        User.id != current_user.id
    ).all()
    
    return users


@router.get("/skills/all")
async def get_all_skills(db: Session = Depends(get_db)):
    skills = db.query(Skill).all()
    return [{"id": s.id, "name": s.name, "category": s.category} for s in skills]


@router.post("/skills")
async def add_skill(
    skill_name: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    skill = db.query(Skill).filter(Skill.name == skill_name).first()
    
    if not skill:
        skill = Skill(name=skill_name)
        db.add(skill)
        db.flush()
    
    if skill not in current_user.skills:
        current_user.skills.append(skill)
        db.commit()
    
    return {"message": "Skill added successfully", "skill": skill.name}


@router.get("/", response_model=List[UserPublicResponse])
async def search_users(
    query: str = None,
    skill: str = None,
    same_university: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    users_query = db.query(User).filter(User.is_active == True, User.id != current_user.id)
    
    if same_university:
        users_query = users_query.filter(
            User.university_domain == current_user.university_domain
        )
    
    if query:
        search = f"%{query}%"
        users_query = users_query.filter(
            (User.username.ilike(search)) |
            (User.full_name.ilike(search)) |
            (User.bio.ilike(search))
        )
    
    if skill:
        users_query = users_query.join(User.skills).filter(
            Skill.name.ilike(f"%{skill}%")
        )
    
    users = users_query.limit(50).all()
    return users


@router.get("/{user_id}", response_model=UserPublicResponse)
async def get_user_profile(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return user
