from pydantic import BaseModel
from typing import List

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage

class ChatRequest(BaseModel):
    user_id: str
    message: str

class ChatResponse(BaseModel):
    response: str
    agent_name: str
    tool_results: List[ToolMessage]
