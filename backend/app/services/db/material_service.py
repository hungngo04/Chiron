import os
import logging
from uuid import uuid4
from typing import List

from fastapi import UploadFile

from app.core.config import root_path

logger = logging.getLogger(__name__)

async def upload_material_to_bulk_storage(file: UploadFile, file_name: str) -> str:
    """
    Handles the actual file storage.
    - Saves the uploaded file in a local directory.
    - Ensures async file handling for efficiency.
    """
    try:
        storage_path = os.path.join(root_path, "local_storage")

        # TODO: Make this available for other file types?
        # Generate a unique file path
        unique_filename = f"{uuid4()}_{file_name}.pdf"
        file_path = os.path.join(storage_path, unique_filename)

        # Write file asynchronously
        with open(file_path, "wb") as buffer:
            buffer.write(await file.read())  # Await the read operation

        return f"File {file_name} uploaded successfully at {str(file_path)}."
    except Exception as e:
        logger.exception(f"Error adding PDF to bulk storage: {e}")
        raise ValueError(f"Failed to process PDF: {e}")