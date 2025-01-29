import uuid

from fastapi import APIRouter, HTTPException

from app.models.chatbot_model import ChatRequest, ChatResponse, ChatGeneration
from app.services.chatbot_service import get_chat_response

generate_thread_id_router = APIRouter(prefix="/generate_thread_id", tags=["Chatbot_UUID_Gen"])
@generate_thread_id_router.post("/", response_model=ChatGeneration)
async def generate_thread_id() -> ChatGeneration:
    return ChatGeneration(thread_id=str(uuid.uuid4()))

chat_router = APIRouter(prefix="/chat", tags=["Chatbot"])
@chat_router.post("/", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    try:
        response_content = await get_chat_response(request)
        
        response_text = response_content.get("content")
        agent_name = response_content.get("agent_name")
        tool_results = response_content.get("tool_results")

        return ChatResponse(
            response = response_text if response_text else "",
            agent_name = agent_name if agent_name else "",
            tool_results = tool_results if tool_results else []
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
