import logging
import os

from langchain_core.tools import tool
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_openai import OpenAIEmbeddings
from langchain_qdrant import QdrantVectorStore

from app.services.db.qdrant_service import QDClient
from app.core.config import root_path

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

@tool
def similarity_search_tool(query: str, collect_name: str = "test_docs") -> str:
    """
    Perform a similarity search for the given query using a PDF-based knowledge base.

    Args:
        query (str): The query to search for.
        file_path (str): The path to the PDF file.

    Returns:
        str: Concatenated results of the top matching pages.
    """
      

    try:
        # TODO: Make this more general to accomodate any model
        embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
        qdclient = QDClient(os.path.join(root_path, "qdrant_storage"))
        vector_store = QdrantVectorStore(
            client=qdclient.client,
            collection_name=collect_name,
            embedding=embeddings,
        )
        
        docs = vector_store.similarity_search(query, k=2)
        logging.info("Similarity search completed.")

        if not docs:
            return "No relevant documents found."

        results = "\n\n".join([f'Page {doc.metadata["page"]}: {doc.page_content[:300]}...' for doc in docs])
        return results

    except Exception as e:
        logging.error(f"Error during similarity search: {e}")
        return "An error occurred during similarity search."
