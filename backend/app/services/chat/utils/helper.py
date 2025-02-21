from typing import List, Dict

from langgraph.prebuilt import ToolNode
from langchain_voyageai import VoyageAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.messages import ToolMessage
from langchain_core.runnables import RunnableLambda
from langchain_community.document_loaders import PyPDFLoader
from langchain.schema import Document
from langchain_docling import DoclingLoader
from langchain_docling.loader import ExportType
from docling.chunking import HybridChunker

def load_pdf(file_path: str) -> tuple[List[Document], List[Document]]:
    """
    Load the PDF and return the list of pages.

    Args:
        file_path (str): The path to the PDF file.

    Returns:
        tuple[List[Document], List[Document]]: Tuple of semantic chunks and original pages.
    """

    original_text_loader = PyPDFLoader(file_path)
    semantic_loader = DoclingLoader(
        file_path,
        export_type=ExportType.DOC_CHUNKS,
    )

    original_pages = original_text_loader.lazy_load()
    semantic_pages = semantic_loader.lazy_load()

    print("------ Original Pages: ------ \n", original_pages)
    print("------ Semantic Pages: ------ \n", semantic_pages)

    all_chunks = []
    for page_doc in semantic_pages:
        print("------ Page Doc: ------ \n", page_doc)
        all_chunks.append(
            Document(
                page_content=page_doc.page_content, 
                metadata=page_doc.metadata,
            )
        )

    return all_chunks, original_pages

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
