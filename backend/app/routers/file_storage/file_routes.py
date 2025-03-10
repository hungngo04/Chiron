from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
import os

file_loader_router = APIRouter(prefix="/file_loader", tags=["File loader"])

@file_loader_router.get("/{file_name}")
async def get_pdf(file_name: str):
    """
    Serves a PDF file from local_storage/<file_name>.
    """
    file_path = f"temp/local_storage/{file_name}"
    
    if not os.path.exists(file_path):
        
        raise HTTPException(status_code=404, detail="File not found")
    
    # Return the PDF as a FileResponse
    return FileResponse(
        file_path,
        media_type="application/pdf",
        headers={"Accept-Ranges": "bytes"}
    )
