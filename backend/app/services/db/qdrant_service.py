import asyncio
import logging
import validators
import os

from uuid import uuid4
from typing import List

from langchain_qdrant import QdrantVectorStore, FastEmbedSparse
from langchain.schema import Document
from langchain_openai import OpenAIEmbeddings
from langchain_voyageai import VoyageAIEmbeddings
from qdrant_client import QdrantClient
from qdrant_client.http.models import Distance, VectorParams

from app.core.config import root_path
from app.services.chat.utils.helper import load_pdf
from app.models.qdrant_models import AddPDFRequest
from app.models.mongodb_models import Material
from app.routers.db.mongodb.material_routes import create_material

logger = logging.getLogger(__name__)

# TODO: make this more general for specific embeddings and models.
async def qdrant_add_pdf_to_storage(request: AddPDFRequest) -> str:
    """
    Adds a PDF to a Qdrant collection by processing its content into embeddings.

    Args:
        request (Any): The request object containing the following attributes:
            - embed_model (str): The embedding model to use (e.g., "text-embedding-ada-002").
            - collect_name (str): The name of the Qdrant collection.
            - file_path (str): The file path to the PDF document.

    Returns:
        str: A message indicating the result of the operation.

    Raises:
        ValueError: If the PDF cannot be loaded or any other processing error occurs.
    """
    try:
        # Extract fields from the request
        embed_model = request.embed_model # embed_model = text-embedding-3-small
        collect_name = request.collect_name # collect_name = test_docs
        file_path = request.file_path # file_path = root_path + /qdrant_storage
        file_name = request.file_name

        # Initialize embeddings
        # embeddings = OpenAIEmbeddings(model=embed_model)
        from app.core.settings import APIKeySettings
        dense_embeddings = VoyageAIEmbeddings(
            voyage_api_key=APIKeySettings().voyage_embeddings, 
            model="voyage-3-large"
        )

        # Initialize Qdrant client
        qdclient = QDClient("https://14c45e7d-8915-4ddf-9c53-a5505ed60ba9.europe-west3-0.gcp.cloud.qdrant.io", APIKeySettings().qdrant_api)
        qdclient.create_collection(collect_name)

        # Load and process PDF pages
        pages = load_pdf(file_path)
        if not pages:
            raise ValueError("Failed to load the PDF document. Please check the file path or contents.")

        # Add pages to the Qdrant collection
        qdclient.add_to_collection(collect_name, dense_embeddings, pages)

        # Add original pages to the MongoDB collection
        new_material = Material(
            material_id=str(uuid4()), # placeholder for now
            original_name=file_name,
            qdrant_collection_name=collect_name
        )
        
        asyncio.create_task(create_material(new_material))

        return f"PDF '{file_path}' added to collection '{collect_name}' successfully."
    
    except Exception as e:
        # Log and raise exceptions for better traceability
        logger.exception(f"Error adding PDF to Qdrant collection: {e}")
        raise ValueError(f"Failed to process PDF: {e}")

class QDClient:
    def __init__(self, cloud_path: str, api_key_str: str):
        """Initialize the Qdrant cloud client."""
        try:
            if not validators.url(cloud_path):
                raise ValueError(f"The cloud url '{cloud_path}' is not valid.")
        
        except ValueError as e:
            logger.exception(f"Invalid path: {e}")
            raise

        self.client = QdrantClient(url=cloud_path, api_key=api_key_str)

    def create_collection(self, collect_name: str) -> str:
        """
        Create a collection in Qdrant.
        :param collect_name: Name of the collection to create.
        :return: A success message.
        """
        try:
            if not self.client.collection_exists(collect_name):
                self.client.create_collection(
                    collection_name=collect_name,
                    vectors_config=VectorParams(size=1024, distance=Distance.COSINE),
                )
                return f"Collection {collect_name} created successfully"
            
            return f"Collection {collect_name} already exists"
        
        except Exception as e:
            logger.exception(f"Failed to create collection: {e}")
            raise ValueError(f"Error creating collection {collect_name}: {e}")

    # TODO: Maybe add timeout for deletion
    def delete_collection(self, collect_name: str) -> str:
        """
        Delete a collection in Qdrant.
        :param collect_name: Name of the collection to delete.
        :return: A success or failure message.
        """
        try:
            if self.client.collection_exists(collect_name):
                self.client.delete_collection(collection_name=collect_name)
                return f"Collection {collect_name} deleted successfully"
            
            return f"Collection {collect_name} does not exist"
        
        except Exception as e:
            logger.exception(f"Failed to delete collection: {e}")
            raise ValueError(f"Error deleting collection {collect_name}: {e}")

    def add_to_collection(self, collect_name: str, embeddings, pages: List[Document]) -> str:
        """
        Add documents to a collection in Qdrant.
        :param collect_name: Name of the collection to add to.
        :param embeddings: The embedding model to use.
        :param pages: List of Document objects to add.
        :return: A success message.
        """
        try:
            # Initialize vector storage
            vector_store = QdrantVectorStore(
                client=self.client,
                collection_name=collect_name,
                embedding=embeddings,
            )

            # Create UUIDs for documents and add to vector storage
            uuids = [str(uuid4()) for _ in range(len(pages))]
            vector_store.add_documents(documents=pages, ids=uuids)
            return f"Added {len(pages)} documents to collection {collect_name} successfully"
        
        except Exception as e:
            logger.exception(f"Failed to add documents to collection: {e}")
            raise ValueError(f"Error adding documents to collection {collect_name}: {e}")

    # TODO: Store the metadata of the added PDFs to use here
    def delete_from_collection(self):
        # # Initialize vector storage
        # vector_store = QdrantVectorStore(
        #     client=self.client,
        #     collection_name=collect_name,
        #     embedding=embeddings,
        # )
        
        # vector_store.delete(ids=[uuids[-1]])
        pass
