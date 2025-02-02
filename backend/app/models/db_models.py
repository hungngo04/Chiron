from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import uuid4

class ChatMessage(BaseModel):
    role: str
    content: str
    tool_call_res: Optional[str] = None
    time_sent: str

class Chat(BaseModel):
    chat_ID: str = Field(default_factory=lambda: str(uuid4()))
    thread: List[ChatMessage]
    date_created: str

class Material(BaseModel):
    material_ID: str = Field(default_factory=lambda: str(uuid4()))
    bulk_ID: Optional[str] = None
    vector_ID: Optional[str] = None

class Class(BaseModel):
    class_ID: str = Field(default_factory=lambda: str(uuid4()))
    class_Name: str
    description: str
    prof_ID: str
    students: List[str]  # List of student_IDs
    materials: List[str]  # List of material_IDs

class Student(BaseModel):
    student_ID: str = Field(default_factory=lambda: str(uuid4()))
    username: str
    password: str
    classes: List[str]  # List of class_IDs
    characteristic: Optional[str] = None
    chats: List[str]  # List of chat_IDs

class Professor(BaseModel):
    prof_ID: str = Field(default_factory=lambda: str(uuid4()))
    username: str
    password: str
    classes: List[str]  # List of class_IDs
