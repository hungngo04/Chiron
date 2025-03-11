from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
import os
import logging
from botocore.exceptions import ClientError, NoCredentialsError

from app.services.db.material_service import s3_client

logger = logging.getLogger(__name__)

# TODO: Change this to be more dynamic later
BUCKET_NAME = "bucknell"

file_loader_router = APIRouter(prefix="/file_loader", tags=["File loader"])

@file_loader_router.get("/{username}/{class_name}/{file_name}")
async def get_pdf(username:str, class_name: str, file_name: str):
    """
    Serves a PDF file from local_storage/<prof_username>/<class_name>/<file_name>.
    """
    s3_key = f"{username}/{class_name}/{file_name}"
    file_path = f"temp/local_storage/{s3_key}"
    
    if not os.path.exists(file_path):
        logger.info(f"File {file_name} not found locally. Fetching from Wasabi S3...")
        
        try:
            # Check if the file exists in S3
            logger.info(f"Attempting to fetch S3 object: {s3_key}")
            
            # Create the directory structure if it doesn't exist
            os.makedirs(os.path.dirname(file_path), exist_ok=True)
            
            with open(file_path, "wb") as f:
                s3_client.download_fileobj(BUCKET_NAME, s3_key, f)
            
            # Verify file was written properly
            if os.path.getsize(file_path) == 0:
                logger.error(f"Downloaded file {file_name} is empty after writing.")
                raise HTTPException(status_code=500, detail="Downloaded file is empty.")
                
            logger.info(f"Successfully downloaded {file_name} from S3 to {file_path}")
            
        except NoCredentialsError:
            logger.error("Wasabi credentials not found.")
            raise HTTPException(status_code=500, detail="Wasabi credentials not configured.")
        
        except ClientError as e:
            if e.response["Error"]["Code"] == "NoSuchKey":
                logger.error(f"File {file_name} not found in S3 under /{username}/{class_name}/")
                raise HTTPException(status_code=404, detail="File not found in storage.")
            else:
                logger.error(f"Error retrieving {file_name} from S3: {str(e)}")
                raise HTTPException(status_code=500, detail="Error retrieving file.")
        
        except Exception as e:
            logger.error(f"Unexpected error while retrieving file: {str(e)}")
            raise HTTPException(status_code=500, detail="Server error retrieving file.")
    
    # Return the PDF as a FileResponse (only if it exists)
    if os.path.exists(file_path):
        return FileResponse(
            file_path,
            media_type="application/pdf",
            headers={"Accept-Ranges": "bytes"}
        )
    else:
        raise HTTPException(status_code=404, detail="File not found")
