from pydantic import BaseModel, field_validator
from typing import List, Union
from datetime import datetime

class LoginRequest(BaseModel):
    username: str
    password: str
    

class RegisterRequest(BaseModel):
    username: str
    password: str
    email: str
    role: str