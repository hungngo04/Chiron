import json

from pydantic import BaseModel, Field
from typing import Any, Dict
from typing import List, Optional
from uuid import uuid4

class Admin(BaseModel):
    admin_id: str = Field(default_factory=lambda: str(uuid4()))
    username: str
    password: str
    role: str

class Professor(BaseModel):
    prof_id: str = Field(default_factory=lambda: str(uuid4()))
    prof_name: str
    username: str
    password: str
    email: str
    role: str
    classes: List[str]  # List of class_ids

class Student(BaseModel):
    student_id: str = Field(default_factory=lambda: str(uuid4()))
    student_name: str
    username: str
    password: str
    email: str
    role: str
    classes: List[str]  # List of class_ids
    characteristic_id: Optional[List[str]] = None # Characteristic ID

class Class(BaseModel):
    class_id: str = Field(default_factory=lambda: str(uuid4()))
    class_name: str
    description: str
    prof_id: str
    students: List[str]  # List of student_IDs
    materials: List[str]  # List of material_IDs

class ChatMessage(BaseModel):
    role: str
    text: str
    tool_call_res: Optional[str] = None  # JSON string of tool results
    agent_name: Optional[str] = None
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
    
    def get_tool_results(self) -> Optional[List[List[Dict[str, Any]]]]:
        """Parse the tool_call_res string into Python objects if it exists"""
        if not self.tool_call_res:
            return None
        try:
            return json.loads(self.tool_call_res)
        except:
            return None

class Chat(BaseModel):
    thread_id: str = Field(default_factory=lambda: str(uuid4()))
    student_id: str
    date_created: str
    class_id: str
    has_messages: bool = False
    messages: List[ChatMessage]
    title: str

class Material(BaseModel):
    material_id: str 
    original_name: str # This is the original name
    qdrant_collection_name: str # This will be the {prof.username}
    s3_path: str # This will be the {prof.username/class.class_name}
    summarization: Optional[str] = None

# TODO: NEED TO CHANGE THESE BASED ON DUY'S IMPLEMENTATION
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