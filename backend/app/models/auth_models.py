from pydantic import BaseModel, field_validator
from typing import List, Union
from datetime import datetime

class LoginRequest(BaseModel):
    username: str
    password: str
    role: str
    

class RegisterRequest(BaseModel):
    username: str
    password: str
    student_name: str
    email: str
    role: str

    @field_validator('role')
    def validate_role(cls, v):
        allowed_roles = ['student', 'professor', 'admin']
        if v not in allowed_roles:
            raise ValueError(f'Role must be one of: {", ".join(allowed_roles)}')
        return v

    @field_validator('email')
    def validate_email(cls, v):
        # Add any email validation logic you need
        if not '@' in v:
            raise ValueError('Invalid email format')
        return v