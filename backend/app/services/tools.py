import logging

from langchain_core.tools import tool
from app.utils.helper import load_pdf
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_openai import OpenAIEmbeddings

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s') 

@tool
def similarity_search_tool(query: str, file_path: str = '/Users/hungngo/Desktop/Work/StartupAITA/tatopia/backend/app/services/mock_pdf/3-ProofTechniques.pdf') -> str:
    """
    Perform a similarity search for the given query using a PDF-based knowledge base.

    Args:
        query (str): The query to search for.
        file_path (str): The path to the PDF file.

    Returns:
        str: Concatenated results of the top matching pages.
    """
    
    # TODO: Handle dynamic pdf loader from databases
    pages = load_pdf(file_path)

    if not pages:
        return "Failed to load the PDF document. Please check the file path or contents."

    try:
        vector_store = InMemoryVectorStore.from_documents(pages, OpenAIEmbeddings())
        docs = vector_store.similarity_search(query, k=2)
        logging.info("Similarity search completed.")

        if not docs:
            return "No relevant documents found."

        results = "\n\n".join([f'Page {doc.metadata["page"]}: {doc.page_content[:300]}...' for doc in docs])
        return results

    except Exception as e:
        logging.error(f"Error during similarity search: {e}")
        return "An error occurred during similarity search."
