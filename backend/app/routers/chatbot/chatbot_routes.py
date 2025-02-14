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
from app.services.chat.utils.chatbot_service import ChatService
from app.services.chat.other_agents.system_prompt_agent import SystemPromptPolishingAgent
from app.services.chat.langgraph.graph import app

message_store: List[Message] = []

generate_thread_id_router = APIRouter(prefix="/generate_thread_id", tags=["Chatbot_UUID_Gen"])
@generate_thread_id_router.post("/", response_model=ChatGeneration)
async def generate_thread_id() -> ChatGeneration:
    return ChatGeneration(thread_id=str(uuid.uuid4()))

prompt_polishing_router = APIRouter(prefix="/prompt_polishing", tags=["Prompt"])
@prompt_polishing_router.post("/", response_model=PromptPolishingResponse)
async def polish_response(request: PromptPolishingRequest) -> PromptPolishingResponse:
    prompt_polishing_agent = SystemPromptPolishingAgent()
    raw_state: MessagesState = {
        "messages": [
            {"role": "user", "content": request.input_prompt}
        ]
    }
    
    polished_prompt = prompt_polishing_agent.polish(raw_state)
    print("Polished prompt:", polished_prompt["polished"])

    response = PromptPolishingResponse(
        polished_response = polished_prompt["polished"]
    )

    return response

chat_router = APIRouter(prefix="/chat", tags=["Chatbot"])
@chat_router.post("/", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    chat_service = ChatService(app)

    try:
        # Add user message to list. TODO: Add to database
        user_message = Message(
            role="user",
            content=request.message,
            timestamp=datetime.datetime.now(datetime.UTC).strftime('%B %d %Y - %H:%M:%S')
        )
        message_store.append(user_message)

        response_content = await chat_service.get_chat_response(request)
        
        response_text = response_content.get("content")
        agent_name = response_content.get("agent_name")
        tool_results = response_content.get("tool_results")

        chat_response = ChatResponse(
            response = response_text if response_text else "",
            agent_name = agent_name if agent_name else "",
            tool_results = tool_results if tool_results else []
        )

        bot_message = Message(
            role="bot",
            content=chat_response,
            timestamp=datetime.datetime.now(datetime.UTC).strftime('%B %d %Y - %H:%M:%S')
        )
        message_store.append(bot_message)
        return chat_response
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

messages_router = APIRouter(prefix="/messages", tags=["Chatbot"])
@messages_router.get("/all", response_model=HistoricalMessageResponse)
async def get_all_messages() -> HistoricalMessageResponse:
    try:
        return HistoricalMessageResponse(messages=message_store)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# TODO: Implement persistence with a database instead of in-memory storage
