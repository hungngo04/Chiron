from typing import List, Dict

from langgraph.prebuilt import ToolNode
from langchain_core.messages import ToolMessage
from langchain_core.runnables import RunnableLambda
from langchain_community.document_loaders import PyPDFLoader
from langchain.schema import Document
from langchain_docling import DoclingLoader
from langchain_docling.loader import ExportType
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI
from langchain.chains.summarize import load_summarize_chain

from app.routers.db.mongodb.material_routes import add_summarization_to_material

async def load_pdf(file_path: str, file_name: str) -> tuple[List[Document], List[Document]]:
    """
    Load the PDF and return the list of pages.

    Args:
        file_path (str): The path to the PDF file.

    Returns:
        tuple[List[Document], List[Document]]: Tuple of semantic chunks and original pages.
    """

    semantic_loader = DoclingLoader(
        file_path,
        export_type=ExportType.DOC_CHUNKS,
    )

    semantic_pages = semantic_loader.lazy_load()

    all_chunks = []
    for page_doc in semantic_pages:
        all_chunks.append(
            Document(
                page_content=page_doc.page_content, 
                metadata=page_doc.metadata,
            )
        )

    # Summarize documents and add to database
    llm = ChatOpenAI(temperature=0, model_name="gpt-3.5-turbo")
    summarization_prompt = PromptTemplate.from_template(
        "Create a comprehensive and concise summary of this lecture document, "
        "highlighting the key points and main ideas:\n\n{text}"
    )
    chain = load_summarize_chain(
        llm, 
        chain_type="stuff", 
        prompt=summarization_prompt
    )

    summary = chain.run(all_chunks)
    await add_summarization_to_material(file_name, summary)

    return all_chunks

async def handle_tool_error(state) -> dict:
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
