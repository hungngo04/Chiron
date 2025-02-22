import datetime
import jwt
from typing import List
from fastapi import HTTPException, Depends, Request
from passlib.context import CryptContext
from app.models.db_models import Student
from app.core.database import mongodb
from app.services.db.auth_db_service import get_user, verify_password

SECRET_KEY = "fuckthisshit"
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Hash password
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

# Verify password
def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

# Generate JWT token
def create_access_token(data: dict, expires_delta: int) -> str:
    to_encode = data.copy()
    expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=expires_delta)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# Retrieve current user from token stored in cookies
async def get_current_user(request: Request):
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        role = payload.get("role")

        if not username:
            raise HTTPException(status_code=401, detail="Invalid token")

        return {"username": username, "role": role}
    
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Role-based access control in the backend
def require_role(required_role: List[str]):
    def role_checker(user: dict = Depends(get_current_user)):
        if user["role"] not in required_role:
            raise HTTPException(status_code=403, detail="Permission denied")
        return user
    return role_checker


# Test function that verifies token
async def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        
        # Verify user exists in MongoDB
        user = await get_user(username)
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
            
        return True
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

async def authenticate_user(username: str, password: str):
    user = await get_user(username)
    if not user:
        return False
    if not verify_password(password, user["password"]):
        return False
    
    # Determine role based on collection (you might want to adjust this logic)
    role = "student"  # Since we're working with student collection
    
    return {
        "username": user["username"],
        "role": role,
        "user_data": user
    }
async def validate_registration(username: str, password: str):
    # Check if username already exists
    existing_user = await get_user(username)
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    # Add any additional validation rules here
    if len(password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
    
    # You could add more password validation rules here
    # For example: requiring numbers, special characters, etc.
    
    return True