from typing import Optional
from passlib.context import CryptContext
from app.core.database import mongodb
from app.models.db_models import Student
from uuid import uuid4

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def get_user(username: str) -> Optional[dict]:
    """Get user from MongoDB students collection"""
    if not mongodb.client:
        return None
    
    user = await mongodb.db["students"].find_one({"username": username})
    if user:
        return user
    return None

async def create_student(username: str, password: str, email: str, role: str) -> Optional[dict]:
    """Create a new student in MongoDB"""
    if not mongodb.client:
        return None
    
    # Check if username already exists
    existing_user = await get_user(username)
    if existing_user:
        return None
    
    # Create new student using the Student model
    new_student = Student(
        student_ID=str(uuid4()),
        username=username,
        password=pwd_context.hash(password),
        email=email,
        role=role,
        classes=[],
        chats=[]
    )
    
    # Insert into MongoDB
    result = await mongodb.db["students"].insert_one(new_student.dict())
    if result.inserted_id:
        return await get_user(username)
    return None

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password hash"""
    return pwd_context.verify(plain_password, hashed_password)