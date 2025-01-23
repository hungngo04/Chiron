from fastapi import APIRouter, HTTPException
from app.models.chatbot_model import ChatRequest, ChatResponse
from app.services.chatbot_service import get_chat_response

router = APIRouter(prefix="/chat", tags=["Chatbot"])

@router.post("/")
async def chat(request: ChatRequest):
    try:
        response_text = await get_chat_response(request)
        return ChatResponse(response=response_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    