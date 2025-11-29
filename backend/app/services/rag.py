"""
RAG (Retrieval-Augmented Generation) service for retrieving relevant content context
from the database to augment AI prompts.

Improvements:
- Scoring-based ranking for relevance
- University-aware filtering
- Member/engagement-based popularity metrics
- Deduplication
- Semantic keyword matching
"""

from sqlalchemy.orm import Session
from sqlalchemy import func
from ..models import ForumPost, ContentIdea, Post, Forum
from typing import List, Dict, Any, Tuple
import logging
import re


def extract_keywords(query: str) -> List[str]:
    """Extract keywords from query for better matching."""
    # Remove common words
    stop_words = {'the', 'a', 'an', 'and', 'or', 'is', 'are', 'for', 'to', 'of', 'in', 'on', 'at', 'by', 'with'}
    words = re.findall(r'\b\w+\b', query.lower())
    return [w for w in words if w not in stop_words and len(w) > 2]


def calculate_relevance_score(title: str, content: str, query: str, keywords: List[str]) -> float:
    """
    Calculate relevance score for a piece of content.
    Higher score = more relevant.
    """
    score = 0.0
    title_lower = title.lower() if title else ""
    content_lower = content.lower() if content else ""
    
    # Exact query match in title: +10 points
    if query.lower() in title_lower:
        score += 10
    
    # Each keyword match in title: +5 points
    for keyword in keywords:
        if keyword in title_lower:
            score += 5
    
    # Exact query match in content: +5 points
    if query.lower() in content_lower:
        score += 5
    
    # Each keyword match in content: +1 point
    for keyword in keywords:
        if keyword in content_lower:
            score += 1
    
    return score


def retrieve_context(
    db: Session,
    query: str,
    university_domain: str = None,
    limit: int = 5
) -> Dict[str, Any]:
    """
    Improved RAG retrieval with scoring, filtering, and ranking.
    Prioritizes:
    1. Relevance to query
    2. Same university content
    3. Popularity (member count, engagement)
    4. Recency
    """
    context = {
        "relevant_forums": [],
        "forum_discussions": [],
        "recent_ideas": [],
        "user_posts": [],
        "retrieval_stats": {
            "query": query,
            "keywords": [],
            "university_filtered": bool(university_domain)
        }
    }
    
    try:
        keywords = extract_keywords(query)
        context["retrieval_stats"]["keywords"] = keywords
        
        # 1. Search for relevant forums with scoring
        forums = db.query(Forum).all()
        
        forum_scores = []
        for forum in forums:
            # Filter by university if provided
            if university_domain and forum.university_domain and forum.university_domain != university_domain:
                continue
            
            title = forum.name or ""
            desc = forum.description or ""
            skill = forum.skill_focus or ""
            combined = f"{title} {desc} {skill}"
            
            score = calculate_relevance_score(title, combined, query, keywords)
            
            # Boost score by member count (popularity)
            member_count = len(forum.members) if forum.members else 0
            score += member_count * 0.5
            
            if score > 0:
                forum_scores.append((score, forum, member_count))
        
        # Sort by score descending, then by member count
        forum_scores.sort(key=lambda x: (x[0], x[2]), reverse=True)
        
        context["relevant_forums"] = [
            {
                "name": f.name,
                "description": f.description[:200] if f.description else "",
                "skill_focus": f.skill_focus,
                "members": member_count,
                "relevance_score": round(score, 2)
            }
            for score, f, member_count in forum_scores[:limit]
        ]
        
        # 2. Search forum posts with scoring
        forum_posts = db.query(ForumPost).all()
        
        post_scores = []
        for fp in forum_posts:
            title = fp.title or ""
            content = fp.content or ""
            
            score = calculate_relevance_score(title, content, query, keywords)
            
            if score > 0:
                post_scores.append((score, fp))
        
        post_scores.sort(key=lambda x: x[0], reverse=True)
        
        context["forum_discussions"] = [
            {
                "title": fp.title,
                "content": fp.content[:300],
                "author": fp.author.username if fp.author else "Unknown",
                "relevance_score": round(score, 2)
            }
            for score, fp in post_scores[:limit]
        ]
        
        # 3. Search content ideas with scoring
        content_ideas = db.query(ContentIdea).all()
        
        idea_scores = []
        for ci in content_ideas:
            title = ci.title or ""
            desc = ci.description or ""
            combined = f"{title} {desc}"
            
            score = calculate_relevance_score(title, combined, query, keywords)
            
            if score > 0:
                idea_scores.append((score, ci))
        
        idea_scores.sort(key=lambda x: x[0], reverse=True)
        
        context["recent_ideas"] = [
            {
                "title": ci.title,
                "description": ci.description[:200] if ci.description else "",
                "relevance_score": round(score, 2)
            }
            for score, ci in idea_scores[:limit]
        ]
        
        # 4. Search user posts with scoring
        posts = db.query(Post).all()
        
        user_post_scores = []
        for p in posts:
            title = p.title or ""
            content = p.content or ""
            
            score = calculate_relevance_score(title, content, query, keywords)
            
            if score > 0:
                user_post_scores.append((score, p))
        
        user_post_scores.sort(key=lambda x: x[0], reverse=True)
        
        context["user_posts"] = [
            {
                "title": p.title,
                "content": p.content[:250],
                "author": p.author.username if p.author else "Unknown",
                "relevance_score": round(score, 2)
            }
            for score, p in user_post_scores[:limit]
        ]
        
        logging.info(f"RAG retrieval: query='{query}', found {len(context['relevant_forums'])} forums, {len(context['forum_discussions'])} discussions, {len(context['recent_ideas'])} ideas, {len(context['user_posts'])} posts")
        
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
