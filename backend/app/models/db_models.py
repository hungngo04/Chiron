from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import uuid4

from langchain.schema import Document

class Professor(BaseModel):
    prof_id: str = Field(default_factory=lambda: str(uuid4()))
    username: str
    password: str
    email: str
    role: str
    classes: List[str]  # List of class_ids

class Student(BaseModel):
    student_id: str = Field(default_factory=lambda: str(uuid4()))
    username: str
    password: str
    email: str
    role: str
    classes: List[str]  # List of class_ids
    characteristic_id: Optional[str] = None # Characteristic ID
    chats: List[str]  # List of chat_ids

class StudentCharacteristic(BaseModel):
    characteristic_id: str = Field(default_factory=lambda: str(uuid4()))
    top_asked_topic: Optional[str] = None
    confusion_topic: Optional[str] = None
    engagement_level: Optional[str] = None
    learning_metric: Optional[str] = None # Is the student actually trying to learn?
    total_time_spent: Optional[float] = None 

class ClassCharacteristic(BaseModel):
    class_id: str
    top_asked_topic: Optional[str] = None
    confusion_topic: Optional[str] = None
    engagement_level: Optional[str] = None
    learning_metric: Optional[str] = None
    total_time_spent: Optional[float] = None 

class Class(BaseModel):
    class_id: str = Field(default_factory=lambda: str(uuid4()))
    class_Name: str
    description: str
    prof_id: str
    students: List[str]  # List of student_IDs
    material_paths: List[str]
    qdrant_collections: str # One class one collection

class ChatMessage(BaseModel):
    role: str
    text: str
    tool_call_res: Optional[str] = None
    agent_name: Optional[str] = None
    created_at: Optional[str] = None
    updated_at: Optional[str] = None

class Chat(BaseModel):
    thread_id: str = Field(default_factory=lambda: str(uuid4())) # Similar to chat_id, but use for Langgraph persistence
    student_id: str
    date_created: str
    class_id: str
    has_messages: bool = False
    messages: List[ChatMessage]

class Material(BaseModel):
    material_id: str 
    original_name: str
    qdrant_collection_name: str
