import os
from pydantic_settings import BaseSettings

# Usage: from app.core.settings import settings
# llm = OpenAI(openai_api_key=settings.OPENAI_API_KEY)

class Settings(BaseSettings):
    OPENAI_API_KEY: str

    class Config:
        env_file = ".env"

# settings = Settings()
