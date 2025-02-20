import logging
import os
import json

from langchain_core.tools import tool
from langchain_voyageai import VoyageAIEmbeddings
from langchain_qdrant import QdrantVectorStore, RetrievalMode

from app.services.db.qdrant_service import QDClient
from app.core.config import root_path

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

@tool
def similarity_search_tool(query: str, collect_name: str = "test_docs") -> list:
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

        qdclient = QDClient("https://14c45e7d-8915-4ddf-9c53-a5505ed60ba9.europe-west3-0.gcp.cloud.qdrant.io", APIKeySettings().qdrant_api)
        vector_store = QdrantVectorStore(
            client=qdclient.client,
            collection_name="test_docs", # TODO - Hung: Pull from the database
            embedding=dense_embeddings,
            retrieval_mode=RetrievalMode.DENSE,
        )
        
        docs_with_scores = vector_store.similarity_search_with_score(query, k=3, score_threshold=0.5)

        # print(" ------ Docs with scores ------\n", docs_with_scores)

        logging.info("Similarity search completed.")

        if not docs_with_scores:
            return "No relevant documents found."
        
        logging.debug("Docs with scores: \n", docs_with_scores)

        results = []
        for doc, score in docs_with_scores:
            if score >= 0.5:
                page_content = doc.page_content
                source = doc.metadata.get("source", "Unknown")
                page_number = (
                    doc.metadata
                    .get("dl_meta", {})
                    .get("doc_items", [{}])[0]
                    .get("prov", [{}])[0]
                    .get("page_no", "Unknown")
                )

                results.append({
                    "content": doc.page_content,
                    "source": source,
                    "page_number": page_number,
                })
        
        return json.dumps(results)

    except Exception as e:
        logging.error(f"Error during similarity search: {e}")
        return "An error occurred during similarity search."


# import logging
# import os
# import json

# from langchain_core.tools import tool
# from langchain_voyageai import VoyageAIEmbeddings
# from langchain_qdrant import QdrantVectorStore, RetrievalMode

# from app.services.db.qdrant_service import QDClient
# from app.core.config import root_path
# from app.models.chatbot_model import SimilaritySearchResult
# # Configure logging
# logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# @tool
# def similarity_search_tool(query: str, collect_name: str = "test_docs") -> list[SimilaritySearchResult]:
#     """
#     Perform a similarity search for the given query using a PDF-based knowledge base.

#     Args:
#         query (str): The query to search for.
#         file_path (str): The path to the PDF file.

#     Returns:
#         list[SimilaritySearchResult]: Results of the top matching pages.
#     """
      
#     try:
#         # TODO: Make this more general to accomodate any model
#         # embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
#         from app.core.settings import APIKeySettings

#         dense_embeddings = VoyageAIEmbeddings(
#             voyage_api_key=APIKeySettings().voyage_embeddings, 
#             model="voyage-3-large"
#         )

#         qdclient = QDClient("https://14c45e7d-8915-4ddf-9c53-a5505ed60ba9.europe-west3-0.gcp.cloud.qdrant.io", APIKeySettings().qdrant_api)
#         vector_store = QdrantVectorStore(
#             client=qdclient.client,
#             collection_name="test_docs", # TODO - Hung: Pull from the database
#             embedding=dense_embeddings,
#             retrieval_mode=RetrievalMode.DENSE,
#         )
        
#         docs_with_scores = vector_store.similarity_search_with_score(query, k=3, score_threshold=0.5)

#         print(" ------ Docs with scores ------\n", docs_with_scores)

#         logging.info("Similarity search completed.")

#         if not docs_with_scores:
#             return "No relevant documents found."
        
#         logging.debug("Docs with scores: \n", docs_with_scores)

#         results = []
#         for doc, score in docs_with_scores:
#             if score >= 0.5:
#                 page_content = doc.page_content
#                 source = doc.metadata.get("source", "Unknown")
#                 page_number = (
#                     doc.metadata
#                     .get("dl_meta", {})
#                     .get("doc_items", [{}])[0]
#                     .get("prov", [{}])[0]
#                     .get("page_no", "Unknown")
#                 )

#                 result = SimilaritySearchResult(
#                     page_content=page_content,
#                     source=source,
#                     page_number=int(page_number)
#                 )
#                 results.append(result)

#         return results

#     except Exception as e:
#         logging.error(f"Error during similarity search: {e}")
#         return "An error occurred during similarity search."
