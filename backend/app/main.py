import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .database import engine, Base
from .routers import (
    auth_router,
    users_router,
    forums_router,
    messages_router,
    content_router,
    voiceovers_router,
    posts_router
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="UniContent - University Content Creator Platform",
    description="A social media content-creation platform for university students",
    version="1.0.0",
    redirect_slashes=False
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(f"{UPLOAD_DIR}/voiceovers", exist_ok=True)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(forums_router)
app.include_router(messages_router)
app.include_router(content_router)
app.include_router(voiceovers_router)
app.include_router(posts_router)


@app.get("/")
async def root():
    return {
        "message": "Welcome to UniContent API",
        "docs": "/docs",
        "version": "1.0.0"
    }


@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}
