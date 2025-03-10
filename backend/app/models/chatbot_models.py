from pydantic import BaseModel, field_validator
from typing import List, Union, Any
from datetime import datetime

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage

class CustomizedToolMessage(BaseModel):
    content: List[str]
    tool_call_id: str
    name: str

class ChatGeneration(BaseModel):
    thread_id: str
    
class ChatRequest(BaseModel):
    user_id: str
    thread_id: str
    class_id: str
    message: str
    qdrant_collection_name: str
    topK: int
    isInternetSearch: bool

class ChatResponse(BaseModel):
    response: str
    agent_name: str
    tool_results: List[Any] = []

class Message(BaseModel):
    role: str
    content: Union[str, ChatResponse]  
    timestamp: str
    
class HistoricalMessageRequest(BaseModel):
    thread_id: str
    user_id: str

class HistoricalMessageResponse(BaseModel):
    messages: List[Message]

class PromptPolishingRequest(BaseModel):
    input_prompt: str
    
class PromptPolishingResponse(BaseModel):
    polished_response: str
