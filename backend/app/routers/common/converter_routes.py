import os
import uuid
import logging
import shutil
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from app.services.db.converter import convert_to_pdf

logger = logging.getLogger(__name__)

pdf_conversion_router = APIRouter(prefix="/convert_file", tags=["PDF Management"])

STORAGE_FOLDER = os.getenv("backend/pdf_storage", "pdf_storage")

@pdf_conversion_router.post("/")
async def convert_file_endpoint(
    file: UploadFile = File(...),
    file_name: str = Form(None)  
):
    """
    Upload a file, convert it to PDF, store it locally, and return the PDF as a response.
    """
    logger.info(f"Received file: {file.filename}, file_name: {file_name}")
    
    try:
        extension = file.filename.split('.')[-1].lower()
        if extension not in ["docx", "xlsx", "pptx", "txt", "jpg", "png"]:  # Allowed formats
            raise HTTPException(status_code=400, detail="Unsupported file format")

        input_path = f"temp_{uuid.uuid4()}.{extension}"
        with open(input_path, "wb") as f:
            f.write(await file.read())

        pdf_path = convert_to_pdf(input_path=input_path, extension=extension, storage_folder=STORAGE_FOLDER)

        if not pdf_path or not os.path.exists(pdf_path):
            raise HTTPException(status_code=500, detail="PDF conversion failed")

        output_filename = file_name.replace(f".{extension}", ".pdf") if file_name else file.filename.replace(f".{extension}", ".pdf")

        return FileResponse(
            path=pdf_path,
            filename=output_filename,
            media_type="application/pdf"
        )

    except HTTPException as e:
        raise e  # Keep original error message
    except Exception as e:
        logger.error(f"Error converting file: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
    finally:
        shutil.rmtree(input_path, ignore_errors=True)
