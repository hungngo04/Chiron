from langchain_core.messages import ToolMessage
from langchain_core.runnables import RunnableLambda
from langchain_community.document_loaders import PyPDFLoader
from langchain.text_splitter import SpacyTextSplitter
from langchain.schema import Document
from typing import List, Dict, Optional

from langgraph.prebuilt import ToolNode

import spacy
spacy.load("en_core_web_sm")

def load_pdf(file_path: str, chunk_size: int = 1000, chunk_overlap: int = 200) -> List[Dict[str, str]]:
    """
    Load the PDF and return the list of pages.

    Args:
        file_path (str): The path to the PDF file.

    Returns:
        List[Document]: List of page contents.
    """
    
    loader = PyPDFLoader(file_path)
    pages = loader.load()

    text_splitter = SpacyTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap
    )

    all_chunks = []
    for page_doc in pages:
        chunks = text_splitter.split_text(page_doc.page_content)
        for chunk in chunks:
            all_chunks.append(
                Document(
                    page_content=chunk, 
                    metadata=page_doc.metadata
                )
            )

    return all_chunks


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
