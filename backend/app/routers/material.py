import uuid
import logging

from fastapi import APIRouter, HTTPException, UploadFile, File, Form

from app.services.db.material_service import upload_material_to_bulk_storage
from app.models.material_model import UploadMaterialResponse

logger = logging.getLogger(__name__)

bulk_upload_material_to_bulk_storage_router = APIRouter(prefix="/upload_material", tags=["PDF Management"])
@bulk_upload_material_to_bulk_storage_router.post("/", response_model=UploadMaterialResponse)
async def bulk_upload_material_to_bulk_storage(
    file: UploadFile = File(...), file_name: str = Form(...)
):
    """
    API endpoint to handle material uploads.
    Accepts a file and file name, saves the file locally, and returns a success response.
    """
    try:
        result = await upload_material_to_bulk_storage(file, file_name)
        return UploadMaterialResponse(status="success", details=result)
    except Exception as e:
        logger.error(f"Error uploading file: {e}")
        raise HTTPException(status_code=500, detail=f"Error adding PDF: {str(e)}")