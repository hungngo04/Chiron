# app/core/settings.py
import os
from dotenv import load_dotenv

from app.services.chat.tool.tools import similarity_search_tool
from app.core.config import root_path

dotenv_path = os.path.join(root_path, ".env")

load_dotenv(dotenv_path)

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
ANTH_API_KEY = os.getenv("ANTH_API_KEY")
LANGSMITH_TRACING = os.getenv("LANGSMITH_TRACING")
LANGSMITH_ENDPOINT = os.getenv("LANGSMITH_ENDPOINT")
LANGSMITH_API_KEY = os.getenv("LANGSMITH_API_KEY")
LANGSMITH_PROJECT = os.getenv("LANGSMITH_PROJECT")
VOYAGE_EMBEDDINGS_API_KEY = os.getenv("VOYAGE_EMBEDDINGS_API_KEY")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")
MONGODB_CONNECTION_STRING = os.getenv("MONGODB_CONNECTION_STRING")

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
        self.supervisor_model = os.getenv("SUPERVISOR_MODEL", "gpt-4o-mini")
        self.analysis_reasoning_model = os.getenv("ANALYSIS_REASONING_MODEL", "gpt-4o-mini")
        self.application_procedural_model = os.getenv("APPLICATION_PROCEDURAL_MODEL", "gpt-4o-mini")
        self.conceptual_model = os.getenv("CONCEPTUAL_MODEL", "gpt-4o-mini")
        self.creation_synthesis_model = os.getenv("CREATION_SYNTHESIS_MODEL", "gpt-4o-mini")
        self.evaluation_critique_model = os.getenv("EVALUATION_CRITIQUE_MODEL", "gpt-4o-mini")
        self.recall_model = os.getenv("RECALL_MODEL", "gpt-4o-mini")
        self.study_skills_model = os.getenv("STUDY_SKILLS_MODEL", "gpt-4o-mini")
        self.fallback_model = os.getenv("FALLBACK_MODEL", "gpt-4o-mini")
        self.polishing_model = "gpt-4o-mini"
        self.default_model = "gpt-4o-mini"
        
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

# TODO: Implement function to add and remove tools dynamically
class ToolSettings:
    def __init__(self):
        self.available_tools = [similarity_search_tool]
