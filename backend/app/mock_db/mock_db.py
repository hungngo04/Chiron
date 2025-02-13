from typing import Optional

mock_users_db = {
    "user": {
        "username": "user",
        "password": "password",
        "email": "user@example.com",
        "role": "user"
    },
    "admin": {
        "username": "admin",
        "password": "adminpassword",
        "email": "admin@example.com",
        "role": "admin"
    }
}

def get_user(username: str) -> Optional[dict]:
    return mock_users_db.get(username)