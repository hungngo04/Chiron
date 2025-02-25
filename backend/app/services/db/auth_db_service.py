from typing import Optional
from passlib.context import CryptContext
from app.core.database import mongodb
from app.models.mongodb_models import Student
from uuid import uuid4

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def get_user(username: str, role: str) -> Optional[dict]:
    """Get user from MongoDB students collection"""
    if not mongodb.client:
        return None
    
    if role == "student":
        user = await mongodb.db["students"].find_one({"username": username})
    elif role == "professor":
        user = await mongodb.db["professors"].find_one({"username": username})
        
    if user:
        return user
    return None

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password hash"""
    return pwd_context.verify(plain_password, hashed_password)