import uuid
import datetime
from fastapi import APIRouter, HTTPException
from typing import List

from langgraph.graph import MessagesState

from app.models.chatbot_model import (
    ChatRequest, 
    ChatResponse, 
    ChatGeneration, 
    HistoricalMessageResponse, 
    Message,
    PromptPolishingRequest,
    PromptPolishingResponse
)
from app.services.chatbot_service import get_chat_response
from app.services.agents.system_prompt_agent import SystemPromptPolishingAgent
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer

auth_router = APIRouter(prefix="/auth", tags=["Authentication"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")
@auth_router.post("/token")
async def login(username: str, password: str):
    # Dummy authentication logic for demonstration purposes
    if username == "user" and password == "password":
        return {"access_token": username, "token_type": "bearer"}
    else:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
async def get_current_user(token: str = Depends(oauth2_scheme)):
    # Dummy user retrieval logic for demonstration purposes
    if token == "user":
        return {"username": "user"}
    else:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")