from typing import Optional
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

mock_users_db = {
    "user": {
        "username": "user",
        "password": pwd_context.hash("password"),  # Hash the stored password
        "email": "user@example.com",
        "role": "user"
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
