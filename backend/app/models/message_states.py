
from typing import TypedDict, List, Annotated
from langchain_core.messages import AnyMessage
from langgraph.graph.message import add_messages

class CustomMessageState(TypedDict):
    messages: Annotated[List[AnyMessage], add_messages]
    previous_agent: str
    regeneration_attempts: int
    qdrant_collection_name: str
    class_context: str
    available_document: str
