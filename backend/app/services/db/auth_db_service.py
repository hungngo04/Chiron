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
    elif role == "admin":
        user = await mongodb.db["admins"].find_one({"username": username})
        
    if user:
        return user
    return None

async def update_student_password(username: str, new_hashed_password: str) -> bool:
    """
    Update the password for a student with the given username.
    Returns True if the update modified a document, False otherwise.
    """
    result = await mongodb.db["students"].update_one(
        {"username": username},
        {"$set": {"password": new_hashed_password}}
    )
    return result.modified_count > 0

async def update_professor_password(username: str, new_hashed_password: str) -> bool:
    """
    Update the password for a professor with the given username.
    Returns True if the update modified a document, False otherwise.
    """
    result = await mongodb.db["professors"].update_one(
        {"username": username},
        {"$set": {"password": new_hashed_password}}
    )
    return result.modified_count > 0
