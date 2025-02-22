from typing import Optional
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

mock_users_db = {
    "professor": {
        "username": "professor",
        "password": pwd_context.hash("password"),  # Hash the stored password
        "email": "prof@example.com",
        "role": "professor"
    },
    "student": {
        "username": "student",
        "password": pwd_context.hash("password"),  # Hash the stored password
        "email": "stud@example.com",
        "role": "student"
    },
    "admin": {
        "username": "admin",
        "password": pwd_context.hash("adminpassword"),  #Hash the stored password
        "email": "admin@example.com",
        "role": "admin"
    }
}

def get_user(username: str) -> Optional[dict]:
    return mock_users_db.get(username)



