# app/core/settings.py
import os
from dotenv import load_dotenv

from app.services.chat.tool.tools import similarity_search_tool, get_class_information_tool
from app.core.config import root_path

dotenv_path = os.path.join(root_path, ".env")

load_dotenv(dotenv_path)

DEPLOY_ENV = os.getenv("DEPLOY_ENV")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
ANTH_API_KEY = os.getenv("ANTH_API_KEY")
LANGSMITH_TRACING = os.getenv("LANGSMITH_TRACING")
LANGSMITH_ENDPOINT = os.getenv("LANGSMITH_ENDPOINT")
LANGSMITH_API_KEY = os.getenv("LANGSMITH_API_KEY")
LANGSMITH_PROJECT = os.getenv("LANGSMITH_PROJECT")
VOYAGE_EMBEDDINGS_API_KEY = os.getenv("VOYAGE_EMBEDDINGS_API_KEY")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")
MONGODB_CONNECTION_STRING = os.getenv("MONGODB_CONNECTION_STRING")
WASABI_ACCESS_KEY=os.getenv("WASABI_ACCESS_KEY")
WASABI_SECRET_KEY=os.getenv("WASABI_SECRET_KEY")

os.environ["OPENAI_API_KEY"] = OPENAI_API_KEY if OPENAI_API_KEY else ""
os.environ["ANTH_API_KEY"] = ANTH_API_KEY if ANTH_API_KEY else ""
os.environ["LANGSMITH_TRACING"] = LANGSMITH_TRACING
os.environ["LANGSMITH_ENDPOINT"] = LANGSMITH_ENDPOINT
os.environ["LANGSMITH_API_KEY"] = LANGSMITH_API_KEY
os.environ["LANGSMITH_PROJECT"] = LANGSMITH_PROJECT

class APIKeySettings:
    def __init__(self):
        self.voyage_embeddings = VOYAGE_EMBEDDINGS_API_KEY
        self.qdrant_api = QDRANT_API_KEY
        self.mongodb_connection_string = MONGODB_CONNECTION_STRING

class ModelSettings:
    def __init__(self):
        self.supervisor_model = "gpt-4o-mini"
        self.analysis_reasoning_model = "gpt-4o"
        self.application_procedural_model = "gpt-4o"
        self.conceptual_model = "gpt-4o"
        self.creation_synthesis_model = "gpt-4o"
        self.evaluation_critique_model = "gpt-4o"
        self.recall_model = "gpt-4o"
        self.study_skills_model = "gpt-4o-mini"
        self.fallback_model = "gpt-4o-mini"
        self.polishing_model = "gpt-4o-mini"
        self.default_model = "gpt-4o-mini"
        self.summarizer_model = "o1-mini"
        
    def __repr__(self):
        return (
            f"ModelSettings("
            f"supervisor_model='{self.supervisor_model}', "
            f"analysis_reasoning_model='{self.analysis_reasoning_model}', "
            f"application_procedural_model='{self.application_procedural_model}', "
            f"conceptual_model='{self.conceptual_model}', "
            f"creation_synthesis_model='{self.creation_synthesis_model}', "
            f"evaluation_critique_model='{self.evaluation_critique_model}', "
            f"recall_model='{self.recall_model}', "
            f"study_skills_model='{self.study_skills_model}'"
            f")"
        )

class ToolSettings:
    def __init__(self):
        self.available_tools = [similarity_search_tool, get_class_information_tool]
