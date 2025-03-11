import logging
import os
import json
import traceback

from langchain_core.tools import tool, InjectedToolArg
from langchain_core.runnables import RunnableConfig
from langchain_voyageai import VoyageAIEmbeddings
from langchain_qdrant import QdrantVectorStore, RetrievalMode

from app.services.db.qdrant_service import QDClient

# Configure logging
logger = logging.getLogger(__name__)

@tool
async def similarity_search_tool(query: str, runnable_config: RunnableConfig) -> list:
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
        top_k = runnable_config["metadata"]["top_k"]

        qdclient = QDClient("https://14c45e7d-8915-4ddf-9c53-a5505ed60ba9.europe-west3-0.gcp.cloud.qdrant.io", APIKeySettings().qdrant_api)
        vector_store = QdrantVectorStore(
            client=qdclient.client,
            collection_name=qdrant_collection_name,
            embedding=dense_embeddings,
            retrieval_mode=RetrievalMode.DENSE,
        )
        
        docs_with_scores = vector_store.similarity_search_with_score(query, k=top_k, score_threshold=0.45)

        logging.info("Similarity search completed.")

        if not docs_with_scores:
            return "No relevant documents found."
        
        logging.debug("Docs with scores: \n", docs_with_scores)

        results = []
        for doc, score in docs_with_scores:
            if score >= 0.45:
                results.append({
                    "content": doc.page_content,
                    "metadata": doc.metadata
                })
        
        return json.dumps(results)

    except Exception as e:
        logging.error(f"Error during similarity search: {e}")
        return "An error occurred during similarity search."

@tool
async def get_class_information_tool(runnable_config: RunnableConfig) -> str:
    """
    Perform database retrieval to get information about this class and what documents are available to the agents.

    Args:
        runnable_config (Dict[str, Any]): Configuration containing thread_id in metadata.

    Returns:
        str: Concatenated results of the information about class and available documents.
    """
    if not isinstance(runnable_config, dict):
        error_msg = f"Invalid runnable_config type: expected dict, got {type(runnable_config)}"
        logger.error(error_msg)
        return f"Error occurred: {error_msg}"
    
    try:
        # Validate required configuration
        if not runnable_config.get("metadata"):
            raise ValueError("Missing 'metadata' in runnable_config")
        
        if not runnable_config["metadata"].get("thread_id"):
            raise ValueError("Missing 'thread_id' in runnable_config metadata")
        
        from app.routers.db.mongodb.chat_routes import read_chat
        from app.routers.db.mongodb.class_routes import read_class
        from app.routers.db.mongodb.material_routes import read_material

        # Query class description
        class_id = runnable_config["metadata"]["class_id"]
                        
        # Get class object
        class_obj = await read_class(class_id)
        if not class_obj:
            raise ValueError(f"Class with ID '{class_id}' not found")
        
        class_desc = class_obj.get("description", "No description available")
        materials = class_obj.get("materials", [])
        
        if not isinstance(materials, list):
            raise TypeError(f"Expected 'materials' to be a list, got {type(materials)}")

        # Process materials
        avail_materials: List[str] = []
        for material_id in materials:
            try:
                material_obj = await read_material(material_id)
                if material_obj:
                    material_desc = material_obj.get("summarization", "No summary available")
                    material_name = material_obj.get("original_name", "Unnamed material")
                    avail_materials.append(f"- {material_name}: {material_desc}")
                else:
                    logger.warning(f"Material with ID '{material_id}' not found")
                    avail_materials.append(f"- Unknown material (ID: {material_id})")
            except Exception as material_err:
                logger.warning(f"Error processing material '{material_id}': {str(material_err)}")
                avail_materials.append(f"- Error loading material (ID: {material_id})")
        
        # Format the result
        result = "** Class description: **\n" + class_desc + "\n\n"
        
        if avail_materials:
            result += "** Available documents: **\n" + "\n".join(avail_materials)
        else:
            result += "** Available documents: **\nNo documents available for this class."
        
        return result
    
    except ImportError as import_err:
        error_msg = f"Module import error: {str(import_err)}"
        logger.error(error_msg)
        return f"System configuration error: Unable to access database services."
    
    except ValueError as val_err:
        error_msg = f"Value error: {str(val_err)}"
        logger.error(error_msg)
        return f"Error occurred: {error_msg}"
    
    except Exception as e:
        # Log the full traceback for debugging
        error_details = traceback.format_exc()
        logger.error(f"Unexpected error in get_class_information_tool: {error_details}")
        
        # Return a user-friendly message
        return "Error retrieving class information. Please try again later or contact support if the issue persists."
