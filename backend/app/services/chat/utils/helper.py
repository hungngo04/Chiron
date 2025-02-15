from typing import List, Dict

from langgraph.prebuilt import ToolNode
from langchain_voyageai import VoyageAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.messages import ToolMessage
from langchain_core.runnables import RunnableLambda
from langchain_community.document_loaders import PyPDFLoader
from langchain.schema import Document

import spacy
spacy.load("en_core_web_sm")

def load_pdf(file_path: str) -> List[Dict[str, str]]:
    """
    Load the PDF and return the list of pages.

    Args:
        file_path (str): The path to the PDF file.

    Returns:
        List[Document]: List of page contents.
    """
    
    loader = PyPDFLoader(file_path)
    pages = loader.load()

    from app.core.settings import APIKeySettings
    embeddings = VoyageAIEmbeddings(
        voyage_api_key=APIKeySettings().voyage_embeddings, 
        model="voyage-3-large"
    )

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=512,      # Adjust this to control chunk length
        chunk_overlap=150,    # Optional overlap to preserve context
        length_function=len,  # Use standard length measurement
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
