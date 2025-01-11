import os
import re
import getpass
from dotenv import load_dotenv

import numpy as np
import openai
from langchain_core.tools import tool
import requests

from app.models.vector_store_retriever import VectorStoreRetriever
from app.services.chatbot_state import State
from app.services.graph import part_1_graph
from app.services.tools import lookup_knowledge

import shutil
import uuid

dotenv_path = os.path.join(os.path.dirname(__file__), "../../.env")
load_dotenv(dotenv_path)

# TODO: Use settings under app.core.settings
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
ANTH_API_KEY = os.getenv("ANTH_API_KEY")

def _set_env(var: str):
    if not os.environ.get(var):
        os.environ[var] = getpass.getpass(f"{var}: ")


async def get_chat_response(request):
    user_message = request.message
    response = "This is a mock response!"

    # Main (test only)
    # Test RAG docs md files: https://github.com/donnemartin/system-design-primer/blob/master/README.md - need to implement a db to retrieve the uploaded docs later

    _set_env(OPENAI_API_KEY)
    _set_env(ANTH_API_KEY)

    response = requests.get("https://github.com/donnemartin/system-design-primer/blob/master/README.md")
    response.raise_for_status()
    knowledge_text = response.text

    docs = [{"page_content": txt} for txt in re.split(r"(?=\n##)", knowledge_text)]

    retriever = VectorStoreRetriever.from_docs(docs, openai.Client())

    mock_questions = [
        "Hey, what is the fail-over and replication patterns in supporting high availability?"
    ]

    thread_id = str(uuid.uuid4())

    config = {
        "configurable": {
            "student_id": "3442 587242",
            "thread_id": thread_id,
        }
    }

    for question in mock_questions:
        events = part_1_graph.stream(
            {"messages": ("user", question)}, config, stream_mode="values"
        )
        for event in events:
            print(event)

    return response
