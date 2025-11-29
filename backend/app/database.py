import os
import sys
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

DATABASE_URL = os.environ.get("DATABASE_URL")

if not DATABASE_URL:
    print("ERROR: DATABASE_URL environment variable is not set")
    print("Please configure your PostgreSQL database connection")
    sys.exit(1)

try:
    engine = create_engine(DATABASE_URL, pool_recycle=300, pool_pre_ping=True)
except Exception as e:
    print(f"ERROR: Failed to create database engine: {e}")
    sys.exit(1)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
