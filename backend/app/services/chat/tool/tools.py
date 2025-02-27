import logging
import os
import json

from langchain_core.tools import tool, InjectedToolArg
from langchain_core.runnables import RunnableConfig
from langchain_voyageai import VoyageAIEmbeddings
from langchain_qdrant import QdrantVectorStore, RetrievalMode

from app.services.db.qdrant_service import QDClient
from app.core.config import root_path

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

@tool
def similarity_search_tool(query: str, runnable_config: RunnableConfig) -> list:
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
        # embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
        from app.core.settings import APIKeySettings

        dense_embeddings = VoyageAIEmbeddings(
            voyage_api_key=APIKeySettings().voyage_embeddings, 
            model="voyage-3-large"
        )

        qdrant_collection_name = runnable_config["metadata"]["qdrant_collection_name"]

        qdclient = QDClient("https://14c45e7d-8915-4ddf-9c53-a5505ed60ba9.europe-west3-0.gcp.cloud.qdrant.io", APIKeySettings().qdrant_api)
        vector_store = QdrantVectorStore(
            client=qdclient.client,
            collection_name=qdrant_collection_name,
            embedding=dense_embeddings,
            retrieval_mode=RetrievalMode.DENSE,
        )
        
        docs_with_scores = vector_store.similarity_search_with_score(query, k=5, score_threshold=0.5)

        logging.info("Similarity search completed.")

        if not docs_with_scores:
            return "No relevant documents found."
        
        logging.debug("Docs with scores: \n", docs_with_scores)

        results = []
        for doc, score in docs_with_scores:
            if score >= 0.5:
                results.append({
                    "content": doc.page_content,
                    "metadata": doc.metadata
                })
        
        return json.dumps(results)

    except Exception as e:
        logging.error(f"Error during similarity search: {e}")
        return "An error occurred during similarity search."
