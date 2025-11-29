import os
import secrets
import logging
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User

SECRET_KEY = os.environ.get("SESSION_SECRET", "dev-secret-key-change-in-production-unicontent-2024")
if os.environ.get("SESSION_SECRET"):
    logging.info("Using SESSION_SECRET from environment")
else:
    logging.warning("SESSION_SECRET not set! Using development default key (DO NOT USE IN PRODUCTION)")

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

UNIVERSITY_DOMAINS = {
    "edu": "University",
    "ac.uk": "UK University",
    "edu.au": "Australian University",
    "edu.in": "Indian University",
    "edu.cn": "Chinese University",
    "ac.jp": "Japanese University",
    "edu.sg": "Singapore University",
    "edu.my": "Malaysian University",
    "edu.ph": "Philippine University",
    "ac.nz": "New Zealand University",
    "edu.br": "Brazilian University",
    "edu.mx": "Mexican University",
    "ac.za": "South African University",
    "edu.eg": "Egyptian University",
    "edu.ng": "Nigerian University",
    "edu.pk": "Pakistani University",
    "edu.bd": "Bangladeshi University",
    "ac.kr": "Korean University",
    "edu.tw": "Taiwanese University",
    "edu.hk": "Hong Kong University",
}


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    logging.debug(f"Token created with user_id: {data.get('sub')}, secret_key_length: {len(SECRET_KEY)}")
    return encoded_jwt


def extract_university_domain(email: str) -> Optional[str]:
    if "@" not in email:
        return None
    
    domain = email.split("@")[1].lower()
    parts = domain.split(".")
    
    for suffix, _ in UNIVERSITY_DOMAINS.items():
        suffix_parts = suffix.split(".")
        if len(parts) >= len(suffix_parts):
            if parts[-len(suffix_parts):] == suffix_parts:
                return domain
    
    return None


def get_university_name(domain: str) -> str:
    parts = domain.split(".")
    
    for suffix, region in UNIVERSITY_DOMAINS.items():
        suffix_parts = suffix.split(".")
        if len(parts) >= len(suffix_parts):
            if parts[-len(suffix_parts):] == suffix_parts:
                uni_parts = parts[:-len(suffix_parts)]
                if uni_parts:
                    uni_name = " ".join(uni_parts).title()
                    return f"{uni_name} University"
                return region
    
    return domain.split(".")[0].title() + " University"


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        user_id = int(user_id)
    except JWTError as e:
        logging.error(f"JWT decode failed: {e}")
        raise credentials_exception
    except (ValueError, TypeError) as e:
        logging.error(f"User ID conversion failed: {e}")
        raise credentials_exception
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception
    
    return user
