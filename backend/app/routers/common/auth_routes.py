<<<<<<< HEAD
import uuid
"""
This module defines the authentication routes for the FastAPI application.
Routes:
    /auth/token (POST): Authenticates a user and returns an access token.
Functions:
    login(username: str, password: str):
        Authenticates a user based on the provided username and password.
        Returns an access token if the credentials are valid.
        Raises HTTPException with status code 401 if the credentials are invalid.
    get_current_user(token: str = Depends(oauth2_scheme)):
        Retrieves the current user based on the provided OAuth2 token.
        Returns the user information if the token is valid.
        Raises HTTPException with status code 401 if the token is invalid.
Dependencies:
    oauth2_scheme: An instance of OAuth2PasswordBearer used to extract the token from the request.
Imports:
    uuid: For generating unique identifiers.
    datetime: For handling date and time operations.
    APIRouter, HTTPException, Depends: FastAPI components for routing and exception handling.
    List: Typing module for type hinting.
    MessagesState: Custom module for handling message states.
    get_chat_response: Service for getting chat responses.
    SystemPromptPolishingAgent: Agent for polishing system prompts.
    """
import jwt
import datetime
from fastapi import APIRouter, HTTPException, Depends, Request, Response
from typing import List
from langgraph.graph import MessagesState
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from app.models.auth_model import LoginRequest, RegisterRequest
from app.mock_db.mock_db import mock_users_db, get_user
from passlib.context import CryptContext


SECRET_KEY = "your_secret_key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 120
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Hashes the password with hashing algorithm
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

# Verifies the password with the hashed password
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

# Generates a JWT token with Role
def create_access_token(data: dict, expires_delta: int = ACCESS_TOKEN_EXPIRE_MINUTES):
    """Generate JWT token."""
    to_encode = data.copy()
    expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=expires_delta)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# TODO: Make sure this calls from the DB to assign role in token
@auth_router.post("/login")
async def login(response: Response, form_data: OAuth2PasswordRequestForm = Depends()):
    # MAKE SURE THAT THE USER'S ROLE IS SET IN DATABASE
=======
import datetime
from fastapi import APIRouter, HTTPException, Depends, Response
from fastapi.security import OAuth2PasswordRequestForm
from app.models.auth_model import RegisterRequest
from app.mock_db.mock_db import mock_users_db, get_user
from app.middlewares.auth import hash_password, verify_password, create_access_token, require_role

ACCESS_TOKEN_EXPIRE_MINUTES = 120
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])

# Login Route
@auth_router.post("/login")
async def login(response: Response, form_data: OAuth2PasswordRequestForm = Depends()):
>>>>>>> users/Duy/Auth-O
    user = get_user(form_data.username)
    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
<<<<<<< HEAD
    access_token = create_access_token(data={"sub": user["username"], "role": user["role"] })
    
    # Set the JWT in an HTTP-only cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,  # Prevent JavaScript access (XSS protection)
        secure=True,  # Only send over HTTPS
        samesite="None",  # Helps prevent CSRF
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60  # Expiry in seconds
=======
    access_token = create_access_token(data={"sub": user["username"], "role": user["role"]}, expires_delta=ACCESS_TOKEN_EXPIRE_MINUTES)

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="None",
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60
>>>>>>> users/Duy/Auth-O
    )

    return {"message": "Login successful"}

<<<<<<< HEAD
# Logout route
@auth_router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("access_token")  # Remove the JWT cookie
    return {"message": "Logged out"}

# Get current user with role
async def get_current_user(request: Request):
    token = request.cookies.get("access_token")  # Extract from cookies

    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        role: str = payload.get("role")
        
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        return {"username": username, "role": role}
    
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Test function that verifies token
async def verify_token(token: str):
    try:
        jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return True
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
# Role-based access control (RBAC)
def require_role(required_role: str):
    def role_checker(user: dict = Depends(get_current_user)):
        if user["role"] != required_role:
            raise HTTPException(status_code=403, detail="Permission denied")
        return user
    return role_checker

# Only admins can register users
=======
# Logout Route
@auth_router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("access_token")
    return {"message": "Logged out"}

# User Registration (Admin Only)
>>>>>>> users/Duy/Auth-O
@auth_router.post("/register")
async def register(register_request: RegisterRequest, admin: dict = Depends(require_role("admin"))):
    if register_request.username in mock_users_db:
        raise HTTPException(status_code=400, detail="Username already exists")

    mock_users_db[register_request.username] = {
        "username": register_request.username,
        "password": hash_password(register_request.password),
        "email": register_request.email,
        "role": register_request.role
    }
<<<<<<< HEAD
    
    return {"message": "User registered successfully"}

# Test admin-only route
@auth_router.get("/admin")
async def admin_dashboard(user: dict = Depends(require_role("admin"))):
    return {"message": "Welcome, Admin!", "user": user}



=======

    return {"message": "User registered successfully"}

# Admin Dashboard Route
@auth_router.get("/admin")
async def admin_dashboard(user: dict = Depends(require_role("admin"))):
    return {"message": "Welcome, Admin!", "user": user}
>>>>>>> users/Duy/Auth-O
