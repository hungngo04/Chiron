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
from fastapi import APIRouter, HTTPException
from typing import List
from langgraph.graph import MessagesState
from app.services.chatbot_service import get_chat_response
from app.services.agents.system_prompt_agent import SystemPromptPolishingAgent
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from app.models.auth_model import LoginRequest, RegisterRequest
from app.mock_db.mock_db import mock_users_db, get_user
from passlib.context import CryptContext


SECRET_KEY = "your_secret_key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: int = ACCESS_TOKEN_EXPIRE_MINUTES):
    """Generate JWT token."""
    to_encode = data.copy()
    expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=expires_delta)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

@auth_router.post("/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = get_user(form_data.username)
    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    access_token = create_access_token(data={"sub": user["username"]})
    return {"access_token": access_token, "token_type": "bearer"}
    
@auth_router.post("/register")
async def register(register_request: RegisterRequest):
    if register_request.username in mock_users_db:
        raise HTTPException(status_code=400, detail="Username already exists")
    mock_users_db[register_request.username] = {
        "username": register_request.username,
        "password": hash_password(register_request.password),
        "email": register_request.email,
        "role": register_request.role
    }
    return {"message": "User registered successfully"}
async def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"username": username}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def verify_token(token: str):
    try:
        jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return True
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    





