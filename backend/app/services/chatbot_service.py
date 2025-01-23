# TODO: Implement actual LangChain interactions
import os
from dotenv import load_dotenv

dotenv_path = os.path.join(os.path.dirname(__file__), "../../.env")
load_dotenv(dotenv_path)

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
ANTH_API_KEY = os.getenv("ANTH_API_KEY")

async def get_chat_response(request):
    user_message = request.message
    response = "This is a mock response!"
    return response
