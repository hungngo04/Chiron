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
    # print(f"{pages[0].metadata}\n")
    # print(pages[0].page_content)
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

def _print_event(event: dict, _printed: set, max_length=1500):
    current_state = event.get("dialog_state")
    if current_state:
        print("Currently in: ", current_state[-1])
    message = event.get("messages")
    if message:
        if isinstance(message, list):
            message = message[-1]
        if message.id not in _printed:
            msg_repr = message.pretty_repr(html=True)
            if len(msg_repr) > max_length:
                msg_repr = msg_repr[:max_length] + " ... (truncated)"
            print(msg_repr)
            _printed.add(message.id)
