from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey, Table
from sqlalchemy.orm import relationship
from datetime import datetime, timezone, timedelta
from .database import Base

IST = timezone(timedelta(hours=5, minutes=30))

user_skills = Table(
    'user_skills',
    Base.metadata,
    Column('user_id', Integer, ForeignKey('users.id', ondelete='CASCADE')),
    Column('skill_id', Integer, ForeignKey('skills.id', ondelete='CASCADE'))
)

forum_members = Table(
    'forum_members',
    Base.metadata,
    Column('user_id', Integer, ForeignKey('users.id', ondelete='CASCADE')),
    Column('forum_id', Integer, ForeignKey('forums.id', ondelete='CASCADE'))
)


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255))
    bio = Column(Text)
    profile_image = Column(String(500))
    university_domain = Column(String(255), nullable=False)
    university_name = Column(String(255))
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST), onupdate=lambda: datetime.now(IST))
    
    skills = relationship("Skill", secondary=user_skills, back_populates="users")
    posts = relationship("Post", back_populates="author", cascade="all, delete-orphan")
    voiceovers = relationship("Voiceover", back_populates="creator", cascade="all, delete-orphan")
    forums_created = relationship("Forum", back_populates="creator", cascade="all, delete-orphan")
    forums_joined = relationship("Forum", secondary=forum_members, back_populates="members")
    messages_sent = relationship("Message", foreign_keys="Message.sender_id", back_populates="sender", cascade="all, delete-orphan")
    messages_received = relationship("Message", foreign_keys="Message.receiver_id", back_populates="receiver", cascade="all, delete-orphan")
    content_ideas = relationship("ContentIdea", back_populates="user", cascade="all, delete-orphan")
    forum_posts = relationship("ForumPost", back_populates="author", cascade="all, delete-orphan")
    activities = relationship("Activity", back_populates="user", cascade="all, delete-orphan")


class Skill(Base):
    __tablename__ = "skills"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    category = Column(String(100))
    
    users = relationship("User", secondary=user_skills, back_populates="skills")


class Post(Base):
    __tablename__ = "posts"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    media_url = Column(String(500))
    visibility = Column(String(50), default="university")
    author_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST), onupdate=lambda: datetime.now(IST))
    
    author = relationship("User", back_populates="posts")


class Forum(Base):
    __tablename__ = "forums"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    category = Column(String(100))
    skill_focus = Column(String(255))
    university_domain = Column(String(255))
    is_private = Column(Boolean, default=False)
    creator_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST))
    
    creator = relationship("User", back_populates="forums_created")
    members = relationship("User", secondary=forum_members, back_populates="forums_joined")
    posts = relationship("ForumPost", back_populates="forum", cascade="all, delete-orphan")


class ForumPost(Base):
    __tablename__ = "forum_posts"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    forum_id = Column(Integer, ForeignKey("forums.id", ondelete="CASCADE"))
    author_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST), onupdate=lambda: datetime.now(IST))
    
    forum = relationship("Forum", back_populates="posts")
    author = relationship("User", back_populates="forum_posts")


class Message(Base):
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False)
    sender_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    receiver_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST))
    
    sender = relationship("User", foreign_keys=[sender_id], back_populates="messages_sent")
    receiver = relationship("User", foreign_keys=[receiver_id], back_populates="messages_received")


class Voiceover(Base):
    __tablename__ = "voiceovers"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    file_url = Column(String(500), nullable=False)
    duration = Column(Integer)
    visibility = Column(String(50), default="university")
    creator_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST))
    
    creator = relationship("User", back_populates="voiceovers")


class ContentIdea(Base):
    __tablename__ = "content_ideas"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    script = Column(Text)
    location_suggestions = Column(Text)
    content_type = Column(String(100))
    target_platform = Column(String(100))
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST))
    
    user = relationship("User", back_populates="content_ideas")


class Activity(Base):
    __tablename__ = "activities"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    activity_type = Column(String(50), nullable=False)  # script, location, idea, forum_post, etc
    title = Column(String(255), nullable=False)
    description = Column(Text)
    content = Column(Text)  # For storing generated content
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST))
    
    user = relationship("User", back_populates="activities")


class UniversityDomain(Base):
    __tablename__ = "university_domains"
    
    id = Column(Integer, primary_key=True, index=True)
    domain = Column(String(255), unique=True, nullable=False)
    university_name = Column(String(255), nullable=False)
    country = Column(String(100))
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(IST))
