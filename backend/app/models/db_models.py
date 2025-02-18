from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import uuid4

from langchain.schema import Document

class Professor(BaseModel):
    prof_ID: str = Field(default_factory=lambda: str(uuid4()))
    username: str
    password: str
    classes: List[str]  # List of class_IDs

class Student(BaseModel):
    student_ID: str = Field(default_factory=lambda: str(uuid4()))
    username: str
    password: str
    classes: List[str]  # List of class_IDs
    characteristic_id: Optional[str] = None # Characteristic ID
    chats: List[str]  # List of chat_IDs

class StudentCharacteristic(BaseModel):
    characteristic_ID: str = Field(default_factory=lambda: str(uuid4()))
    top_asked_topic: Optional[str] = None
    confusion_topic: Optional[str] = None
    engagement_level: Optional[str] = None
    learning_metric: Optional[str] = None # Is the student actually trying to learn?
    total_time_spent: Optional[float] = None 

class ClassCharacteristic(BaseModel):
    class_ID: str
    top_asked_topic: Optional[str] = None
    confusion_topic: Optional[str] = None
    engagement_level: Optional[str] = None
    learning_metric: Optional[str] = None
    total_time_spent: Optional[float] = None 

class Class(BaseModel):
    class_ID: str = Field(default_factory=lambda: str(uuid4()))
    class_Name: str
    description: str
    prof_ID: str
    students: List[str]  # List of student_IDs
    materials: List[str]  # List of material_IDs

class ChatMessage(BaseModel):
    role: str
    content: str
    tool_call_res: Optional[str] = None
    agent_name: Optional[str] = None
    created_at: str
    updated_at: str

class Chat(BaseModel):
    thread_ID: str = Field(default_factory=lambda: str(uuid4())) # Similar to chat_ID, but use for Langgraph persistence
    student_ID: str
    date_created: str
    class_ID: str
    has_messages: bool = False
    messages: List[ChatMessage]

class Material(BaseModel):
    material_ID: str = Field(default_factory=lambda: str(uuid4()))
    bulk_ID: Optional[str] = None
    page_vectors: Optional[List[str]] = None
    original_pages: Optional[List[Document]] = None
    qdrant_collection_name: str
