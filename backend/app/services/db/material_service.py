import os
import logging
import boto3
from uuid import uuid4
from typing import List

from fastapi import UploadFile

from app.core.config import root_path
from app.core.settings import WASABI_ACCESS_KEY, WASABI_SECRET_KEY

logger = logging.getLogger(__name__)

WASABI_ENDPOINT_URL = "https://s3.us-east-1.wasabisys.com"

s3_client = boto3.client("s3", 
                         aws_access_key_id=WASABI_ACCESS_KEY, 
                         aws_secret_access_key=WASABI_SECRET_KEY, 
                         endpoint_url=WASABI_ENDPOINT_URL,
                         region_name="us-east-1"
                         )

async def upload_material_to_object_storage(file_path: str, folder: str, bucket_name="bucknell") -> str:
    """
    Uploads a file to an S3 bucket and returns the success msg.
    """
    try:
        file_name = os.path.basename(file_path)
        s3_key = f"{folder}/{file_name}"  # Store in the specified folder

        # Upload file
        s3_client.upload_file(file_path, bucket_name, s3_key)

        # Return success msg
        return f"Successfully uploaded file in bucket {bucket_name} with path {s3_key}"
    
    except Exception as e:
        logger.exception(f"Error adding PDF to object storage: {e}")
        raise RuntimeError(f"Failed to upload to S3: {e}")
    
async def get_material_from_object_storage(file_path: str, folder: str, bucket_name="bucknell") -> str:
    """
    Uploads a file to an S3 bucket and returns the success msg.
    """
    try:
        file_name = os.path.basename(file_path)
        s3_key = f"{folder}/{file_name}"  # Store in the specified folder

        # Upload file
        s3_client.upload_file(file_path, bucket_name, s3_key)

        # Return success msg
        return f"Successfully uploaded file in bucket {bucket_name} with path {s3_key}"
    
    except Exception as e:
        logger.exception(f"Error adding PDF to object storage: {e}")
        raise RuntimeError(f"Failed to upload to S3: {e}")