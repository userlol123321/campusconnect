from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import User, Forum, ForumPost
from ..schemas.forum import (
    ForumCreate, ForumResponse, ForumUpdate,
    ForumPostCreate, ForumPostResponse, ForumPostUpdate
)
from ..services.auth import get_current_user

router = APIRouter(prefix="/api/forums", tags=["Forums"])


@router.post("/", response_model=ForumResponse, status_code=status.HTTP_201_CREATED)
async def create_forum(
    forum_data: ForumCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    forum = Forum(
        name=forum_data.name,
        description=forum_data.description,
        category=forum_data.category,
        skill_focus=forum_data.skill_focus,
        is_private=forum_data.is_private,
        university_domain=current_user.university_domain if forum_data.is_private else None,
        creator_id=current_user.id
    )
    
    forum.members.append(current_user)
    
    db.add(forum)
    db.commit()
    db.refresh(forum)
    
    return ForumResponse(
        id=forum.id,
        name=forum.name,
        description=forum.description,
        category=forum.category,
        skill_focus=forum.skill_focus,
        university_domain=forum.university_domain,
        is_private=forum.is_private,
        creator_id=forum.creator_id,
        created_at=forum.created_at,
        member_count=len(forum.members),
        creator=forum.creator
    )


@router.get("/", response_model=List[ForumResponse])
async def get_forums(
    category: str = None,
    skill: str = None,
    university_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Forum)
    
    if university_only:
        query = query.filter(
            (Forum.university_domain == current_user.university_domain) |
            (Forum.university_domain == None)
        )
    else:
        query = query.filter(
            (Forum.is_private == False) |
            (Forum.university_domain == current_user.university_domain)
        )
    
    if category:
        query = query.filter(Forum.category == category)
    
    if skill:
        query = query.filter(Forum.skill_focus.ilike(f"%{skill}%"))
    
    forums = query.all()
    
    return [
        ForumResponse(
            id=f.id,
            name=f.name,
            description=f.description,
            category=f.category,
            skill_focus=f.skill_focus,
            university_domain=f.university_domain,
            is_private=f.is_private,
            creator_id=f.creator_id,
            created_at=f.created_at,
            member_count=len(f.members),
            creator=f.creator
        ) for f in forums
    ]


@router.get("/my-forums", response_model=List[ForumResponse])
async def get_my_forums(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    forums = db.query(Forum).filter(
        Forum.members.any(id=current_user.id)
    ).all()
    
    return [
        ForumResponse(
            id=f.id,
            name=f.name,
            description=f.description,
            category=f.category,
            skill_focus=f.skill_focus,
            university_domain=f.university_domain,
            is_private=f.is_private,
            creator_id=f.creator_id,
            created_at=f.created_at,
            member_count=len(f.members),
            creator=f.creator
        ) for f in forums
    ]


@router.get("/{forum_id}", response_model=ForumResponse)
async def get_forum(
    forum_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    forum = db.query(Forum).filter(Forum.id == forum_id).first()
    
    if not forum:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum not found"
        )
    
    if forum.is_private and forum.university_domain != current_user.university_domain:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This forum is private to another university"
        )
    
    return ForumResponse(
        id=forum.id,
        name=forum.name,
        description=forum.description,
        category=forum.category,
        skill_focus=forum.skill_focus,
        university_domain=forum.university_domain,
        is_private=forum.is_private,
        creator_id=forum.creator_id,
        created_at=forum.created_at,
        member_count=len(forum.members),
        creator=forum.creator
    )


@router.post("/{forum_id}/join")
async def join_forum(
    forum_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    forum = db.query(Forum).filter(Forum.id == forum_id).first()
    
    if not forum:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum not found"
        )
    
    if forum.is_private and forum.university_domain != current_user.university_domain:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This forum is private to another university"
        )
    
    if current_user in forum.members:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already a member of this forum"
        )
    
    forum.members.append(current_user)
    db.commit()
    
    return {"message": "Successfully joined forum"}


@router.post("/{forum_id}/leave")
async def leave_forum(
    forum_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    forum = db.query(Forum).filter(Forum.id == forum_id).first()
    
    if not forum:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum not found"
        )
    
    if current_user not in forum.members:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Not a member of this forum"
        )
    
    if forum.creator_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Forum creator cannot leave. Delete the forum instead."
        )
    
    forum.members.remove(current_user)
    db.commit()
    
    return {"message": "Successfully left forum"}


@router.post("/{forum_id}/posts", response_model=ForumPostResponse, status_code=status.HTTP_201_CREATED)
async def create_forum_post(
    forum_id: int,
    post_data: ForumPostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    forum = db.query(Forum).filter(Forum.id == forum_id).first()
    
    if not forum:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum not found"
        )
    
    if current_user not in forum.members:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Must be a member to post"
        )
    
    post = ForumPost(
        title=post_data.title,
        content=post_data.content,
        forum_id=forum_id,
        author_id=current_user.id
    )
    
    db.add(post)
    db.commit()
    db.refresh(post)
    
    return post


@router.get("/{forum_id}/posts", response_model=List[ForumPostResponse])
async def get_forum_posts(
    forum_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    forum = db.query(Forum).filter(Forum.id == forum_id).first()
    
    if not forum:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum not found"
        )
    
    if forum.is_private and forum.university_domain != current_user.university_domain:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This forum is private to another university"
        )
    
    posts = db.query(ForumPost).filter(
        ForumPost.forum_id == forum_id
    ).order_by(ForumPost.created_at.desc()).all()
    
    return posts


@router.delete("/{forum_id}")
async def delete_forum(
    forum_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    forum = db.query(Forum).filter(Forum.id == forum_id).first()
    
    if not forum:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum not found"
        )
    
    if forum.creator_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the creator can delete the forum"
        )
    
    db.delete(forum)
    db.commit()
    
    return {"message": "Forum deleted successfully"}
