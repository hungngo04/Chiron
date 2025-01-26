from langchain_core.messages import ToolMessage
from langchain_core.runnables import RunnableLambda
from langchain_community.document_loaders import PyPDFLoader
from typing import List, Dict, Optional

from langgraph.prebuilt import ToolNode

def load_pdf(file_path: str) -> List[Dict[str, str]]:
    """
    Load the PDF and return the list of pages.

    Args:
        file_path (str): The path to the PDF file.

    Returns:
        List[Dict[str, str]]: List of page contents.
    """
    
    loader = PyPDFLoader(file_path)
    pages = []
    for page in loader.lazy_load():
        pages.append(page)
    return pages

def handle_tool_error(state) -> dict:
    error = state.get("error")
    tool_calls = state["messages"][-1].tool_calls
    return {
        "messages": [
            ToolMessage(
                content=f"Error: {repr(error)}\n please fix your mistakes.",
                tool_call_id=tc["id"],
            )
            for tc in tool_calls
        ]
    }

def create_tool_node_with_fallback(tools: list) -> dict:
    return ToolNode(tools).with_fallbacks(
        [RunnableLambda(handle_tool_error)], exception_key="error"
    )
