"""
RAG (Retrieval-Augmented Generation) service for retrieving relevant content context
from the database to augment AI prompts.
"""

from sqlalchemy.orm import Session
from ..models import ForumPost, ContentIdea, Post, Forum
from typing import List, Dict, Any
import logging


def retrieve_context(
    db: Session,
    query: str,
    university_domain: str = None,
    limit: int = 5
) -> Dict[str, Any]:
    """
    Retrieve relevant context from the database to augment the AI prompt.
    Searches forums, forum posts, content ideas, and user posts for relevant content.
    """
    context = {
        "relevant_forums": [],
        "forum_discussions": [],
        "recent_ideas": [],
        "user_posts": []
    }
    
    try:
        # Search for relevant forums (by name, description, or skill focus)
        forums = db.query(Forum).filter(
            Forum.name.ilike(f"%{query}%") | 
            Forum.description.ilike(f"%{query}%") | 
            Forum.skill_focus.ilike(f"%{query}%")
        ).order_by(Forum.created_at.desc()).limit(limit).all()
        
        context["relevant_forums"] = [
            {
                "name": f.name,
                "description": f.description[:200] if f.description else "",
                "skill_focus": f.skill_focus,
                "members": len(f.members) if f.members else 0
            }
            for f in forums
        ]
        
        # Search forum posts for relevant discussions
        forum_posts = db.query(ForumPost).filter(
            ForumPost.content.ilike(f"%{query}%") | ForumPost.title.ilike(f"%{query}%")
        ).order_by(ForumPost.created_at.desc()).limit(limit).all()
        
        context["forum_discussions"] = [
            {
                "title": fp.title,
                "content": fp.content[:300],  # First 300 chars
                "author": fp.author.username if fp.author else "Unknown"
            }
            for fp in forum_posts
        ]
        
        # Search recent content ideas for inspiration
        content_ideas = db.query(ContentIdea).filter(
            ContentIdea.description.ilike(f"%{query}%") | ContentIdea.title.ilike(f"%{query}%")
        ).order_by(ContentIdea.created_at.desc()).limit(limit).all()
        
        context["recent_ideas"] = [
            {
                "title": ci.title,
                "description": ci.description[:200] if ci.description else ""
            }
            for ci in content_ideas
        ]
        
        # Search user posts for trending content
        posts = db.query(Post).filter(
            Post.content.ilike(f"%{query}%") | Post.title.ilike(f"%{query}%")
        ).order_by(Post.created_at.desc()).limit(limit).all()
        
        context["user_posts"] = [
            {
                "title": p.title,
                "content": p.content[:250],
                "author": p.author.username if p.author else "Unknown"
            }
            for p in posts
        ]
        
    except Exception as e:
        logging.error(f"Error retrieving RAG context: {e}")
    
    return context


def format_context_for_prompt(context: Dict[str, Any]) -> str:
    """
    Format retrieved context into a readable string for the AI prompt.
    """
    formatted = "\n\n--- RELEVANT CONTEXT FROM COMMUNITY ---\n"
    
    if context.get("relevant_forums"):
        formatted += "\nRelevant Creator Communities (Forums):\n"
        for i, forum in enumerate(context["relevant_forums"][:3], 1):
            formatted += f"{i}. {forum['name']} ({forum['members']} members)"
            if forum['skill_focus']:
                formatted += f" - Focus: {forum['skill_focus']}"
            if forum['description']:
                formatted += f" - {forum['description']}"
            formatted += "\n"
    
    if context.get("forum_discussions"):
        formatted += "\nRecent Forum Discussions:\n"
        for i, discussion in enumerate(context["forum_discussions"][:3], 1):
            formatted += f"{i}. {discussion['title']} (by @{discussion['author']}): {discussion['content']}\n"
    
    if context.get("recent_ideas"):
        formatted += "\nTrending Content Ideas:\n"
        for i, idea in enumerate(context["recent_ideas"][:3], 1):
            formatted += f"{i}. {idea['title']}: {idea['description']}\n"
    
    if context.get("user_posts"):
        formatted += "\nPopular Posts:\n"
        for i, post in enumerate(context["user_posts"][:3], 1):
            formatted += f"{i}. {post['title']} (by @{post['author']}): {post['content']}\n"
    
    formatted += "\n--- END CONTEXT ---\n"
    return formatted
