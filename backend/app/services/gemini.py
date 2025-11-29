import os
import json
import logging
from typing import List, Dict, Any

client = None

def get_client():
    global client
    if client is None:
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY environment variable is not set")
        from google import genai
        client = genai.Client(api_key=api_key)
    return client


async def generate_script(
    topic: str,
    content_type: str,
    target_platform: str,
    duration: str = None,
    tone: str = None,
    target_audience: str = None,
    additional_notes: str = None,
    rag_context: str = None
) -> Dict[str, Any]:
    from google.genai import types
    
    context_section = f"\n{rag_context}" if rag_context else ""
    
    prompt = f"""You are an expert content creator and scriptwriter for social media. 
Generate a complete, engaging script for the following:

Topic: {topic}
Content Type: {content_type}
Platform: {target_platform}
{f'Target Duration: {duration}' if duration else ''}
{f'Tone: {tone}' if tone else 'Tone: Engaging and authentic'}
{f'Target Audience: {target_audience}' if target_audience else ''}
{f'Additional Notes: {additional_notes}' if additional_notes else ''}{context_section}

Please provide:
1. A complete script with clear sections (hook, intro, main content, call-to-action, outro)
2. 5 catchy title suggestions
3. 10 relevant hashtags
4. 5 production tips specific to this content

Format your response as JSON with the following structure:
{{
    "script": "The complete script with sections clearly marked",
    "title_suggestions": ["title1", "title2", "title3", "title4", "title5"],
    "hashtag_suggestions": ["#hashtag1", "#hashtag2", ...],
    "tips": ["tip1", "tip2", "tip3", "tip4", "tip5"]
}}
"""

    try:
        genai_client = get_client()
        response = genai_client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            ),
        )
        
        result = json.loads(response.text)
        return result
    except Exception as e:
        logging.error(f"Error generating script: {e}")
        return {
            "script": f"Error generating script. Please try again. Error: {str(e)}",
            "title_suggestions": [],
            "hashtag_suggestions": [],
            "tips": []
        }


async def generate_location_suggestions(
    content_type: str,
    theme: str,
    university_name: str = None,
    city: str = None,
    indoor_outdoor: str = None
) -> Dict[str, Any]:
    from google.genai import types
    
    prompt = f"""You are a location scout expert for content creators. 
Suggest ideal filming/content creation locations for the following:

Content Type: {content_type}
Theme/Vibe: {theme}
{f'University: {university_name}' if university_name else ''}
{f'City: {city}' if city else ''}
{f'Preference: {indoor_outdoor}' if indoor_outdoor else 'Consider both indoor and outdoor locations'}

Please provide:
1. 5-7 location suggestions with details
2. 5 location-specific filming tips

Format your response as JSON with the following structure:
{{
    "locations": [
        {{
            "name": "Location name",
            "type": "indoor/outdoor/both",
            "description": "Brief description",
            "best_time": "Best time to shoot",
            "lighting_notes": "Lighting considerations",
            "vibe": "The mood/aesthetic this location provides"
        }}
    ],
    "tips": ["tip1", "tip2", "tip3", "tip4", "tip5"]
}}
"""

    try:
        genai_client = get_client()
        response = genai_client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            ),
        )
        
        result = json.loads(response.text)
        return result
    except Exception as e:
        logging.error(f"Error generating location suggestions: {e}")
        return {
            "locations": [],
            "tips": [f"Error generating suggestions. Please try again. Error: {str(e)}"]
        }


async def generate_content_ideas(
    niche: str,
    platform: str,
    trending_topics: str = None,
    count: int = 5,
    rag_context: str = None
) -> List[Dict[str, str]]:
    from google.genai import types
    
    context_section = f"\n{rag_context}" if rag_context else ""
    
    prompt = f"""You are a viral content strategist for university student creators.
Generate {count} unique, trending content ideas for:

Niche: {niche}
Platform: {platform}
{f'Consider these trending topics: {trending_topics}' if trending_topics else ''}{context_section}

For each idea, provide:
1. A catchy title
2. Brief concept description
3. Why it could go viral
4. Estimated production difficulty (easy/medium/hard)

Format as JSON array:
[
    {{
        "title": "Content title",
        "description": "Brief concept",
        "viral_potential": "Why it could go viral",
        "difficulty": "easy/medium/hard"
    }}
]
"""

    try:
        genai_client = get_client()
        response = genai_client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            ),
        )
        
        result = json.loads(response.text)
        return result
    except Exception as e:
        logging.error(f"Error generating content ideas: {e}")
        return []
