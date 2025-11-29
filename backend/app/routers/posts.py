from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import User, Post
from ..schemas.post import PostCreate, PostResponse, PostUpdate
from ..services.auth import get_current_user

router = APIRouter(prefix="/api/posts", tags=["Posts"])


@router.post("/", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
async def create_post(
    post_data: PostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = Post(
        title=post_data.title,
        content=post_data.content,
        media_url=post_data.media_url,
        visibility=post_data.visibility,
        author_id=current_user.id
    )
    
    db.add(post)
    db.commit()
    db.refresh(post)
    
    return post


@router.get("/", response_model=List[PostResponse])
async def get_posts(
    visibility: str = None,
    university_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Post)
    
    if university_only:
        query = query.join(User).filter(
            User.university_domain == current_user.university_domain,
            Post.visibility.in_(["public", "university"])
        )
    else:
        query = query.join(User).filter(
            (Post.visibility == "public") |
            (
                (Post.visibility == "university") &
                (User.university_domain == current_user.university_domain)
            ) |
            (Post.author_id == current_user.id)
        )
    
    if visibility:
        query = query.filter(Post.visibility == visibility)
    
    posts = query.order_by(Post.created_at.desc()).all()
    
    return posts


@router.get("/my-posts", response_model=List[PostResponse])
async def get_my_posts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    posts = db.query(Post).filter(
        Post.author_id == current_user.id
    ).order_by(Post.created_at.desc()).all()
    
    return posts


@router.get("/{post_id}", response_model=PostResponse)
async def get_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    author = db.query(User).filter(User.id == post.author_id).first()
    
    if post.visibility == "private" and post.author_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This post is private"
        )
    
    if post.visibility == "university" and author.university_domain != current_user.university_domain:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This post is only available to users from the same university"
        )
    
    return post


@router.put("/{post_id}", response_model=PostResponse)
async def update_post(
    post_id: int,
    update_data: PostUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = db.query(Post).filter(
        Post.id == post_id,
        Post.author_id == current_user.id
    ).first()
    
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found or you don't have permission"
        )
    
    if update_data.title is not None:
        post.title = update_data.title
    if update_data.content is not None:
        post.content = update_data.content
    if update_data.media_url is not None:
        post.media_url = update_data.media_url
    if update_data.visibility is not None:
        post.visibility = update_data.visibility
    
    db.commit()
    db.refresh(post)
    
    return post


@router.delete("/{post_id}")
async def delete_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = db.query(Post).filter(
        Post.id == post_id,
        Post.author_id == current_user.id
    ).first()
    
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found or you don't have permission"
        )
    
    db.delete(post)
    db.commit()
    
    return {"message": "Post deleted"}
