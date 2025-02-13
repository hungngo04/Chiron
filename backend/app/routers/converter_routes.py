import os
import uuid
import logging
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse

# Import the conversion function
# Make sure your converter.py has: convert_to_pdf(input_path, extension, storage_folder) -> str
from app.services.converter import convert_to_pdf

logger = logging.getLogger(__name__)

pdf_conversion_router = APIRouter(prefix="/convert_file", tags=["PDF Management"])

@pdf_conversion_router.post("/")
async def convert_file_endpoint(
    file: UploadFile = File(...),
    file_name: str = Form(...)
):
    """
    Upload a file, convert it to PDF, store it locally, and return the PDF as response.
    """
    try:
        extension = file.filename.split('.')[-1].lower()
        input_path = f"temp_{uuid.uuid4()}.{extension}"
        with open(input_path, "wb") as f:
            f.write(await file.read())
        pdf_path = convert_to_pdf(
            input_path=input_path,
            extension=extension,
            storage_folder="pdf_storage"  
        )
        output_filename = file_name.replace(f".{extension}", ".pdf")

        return FileResponse(
            path=pdf_path,
            filename=output_filename,
            media_type="application/pdf"
        )

    except ValueError as ve:
        logger.error(f"Unsupported format: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Error converting file: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # 6. Remove the temporary input file
        if os.path.exists(input_path):
            os.remove(input_path)
        # If you want to keep the converted PDF permanently stored,
        # do NOT remove pdf_path here. Comment out the following line if you want to keep it:
        #
        # if os.path.exists(pdf_path):
        #     os.remove(pdf_path)
