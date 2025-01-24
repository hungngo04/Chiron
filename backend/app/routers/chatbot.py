from fastapi import APIRouter, HTTPException
from app.models.chatbot_model import ChatRequest, ChatResponse
from app.services.chatbot_service import get_chat_response
from langchain_core.messages import AIMessage, HumanMessage, ToolMessage

router = APIRouter(prefix="/chat", tags=["Chatbot"])

@router.post("/")
async def chat(request: ChatRequest):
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
    