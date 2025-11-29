# UniContent - University Content Creator Platform

## Overview
UniContent is a full-stack social media content-creation platform designed specifically for university students. It enables creators to connect, collaborate, and generate content ideas using AI.

## Project Architecture

### Backend (FastAPI + PostgreSQL)
- **Location**: `/backend/app/`
- **Framework**: FastAPI with SQLAlchemy ORM
- **Database**: PostgreSQL (Neon-backed)
- **Port**: 8000

#### Key Files:
- `main.py` - FastAPI application entry point with CORS and routers
- `database.py` - Database connection and session management
- `models.py` - SQLAlchemy models (User, Forum, Message, Voiceover, etc.)
- `routers/` - REST API endpoints
  - `auth.py` - Authentication (register, login, email validation)
  - `users.py` - User profile management
  - `forums.py` - Forum CRUD and membership
  - `messages.py` - In-app messaging system
  - `content.py` - AI content generation (Gemini)
  - `voiceovers.py` - Audio file upload/sharing
  - `posts.py` - User posts

### Frontend (React + Vite + Tailwind)
- **Location**: `/frontend/`
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS with custom animations
- **Port**: 5000

#### Key Files:
- `src/App.jsx` - Main router configuration
- `src/context/AuthContext.jsx` - Authentication state management
- `src/context/ThemeContext.jsx` - Light/dark mode toggle
- `src/components/Layout.jsx` - Main app layout with sidebar
- `src/pages/` - All application pages

## Features

### Authentication
- University email domain restriction (.edu, .ac.uk, etc.)
- Auto-detection of university from email domain
- JWT-based session management

### Forums
- Skill-based creator communities
- University-specific private forums
- Post discussions and connect with creators

### Messaging
- Real-time in-app messaging
- Conversation threads
- Read receipts

### AI Content Generation (Gemini API)
- Script generation with customizable parameters
- Location suggestions for filming
- Content idea brainstorming

### Voiceovers
- Audio file upload and sharing
- Privacy controls (public, university, private)
- Playback and download

## Environment Variables

### Required Secrets:
- `DATABASE_URL` - PostgreSQL connection string (auto-configured)
- `SESSION_SECRET` - JWT signing key
- `GEMINI_API_KEY` - Google Gemini API key for AI features

## Running the Application

### Development:
- Backend: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`
- Frontend: `cd frontend && npm run dev`

### Access:
- Frontend UI: Port 5000
- Backend API: Port 8000
- API Documentation: http://localhost:8000/docs

## Recent Changes
- Initial project setup with full-stack architecture
- University email validation system implemented
- AI content generation integrated with Gemini
- Modern UI with Framer Motion animations
- Light/dark mode theme support
