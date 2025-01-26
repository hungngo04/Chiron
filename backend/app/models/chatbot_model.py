from pydantic import BaseModel
from typing import List

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage

class ChatGeneration(BaseModel):
    thread_id: str
    
class ChatRequest(BaseModel):
    user_id: str
    thread_id: str
    message: str

class ChatResponse(BaseModel):
    response: str
    agent_name: str
    tool_results: List[ToolMessage]
