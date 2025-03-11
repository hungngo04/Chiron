import uuid
import logging
import os
import shutil

from fastapi import APIRouter, HTTPException, UploadFile, File, Form

from app.routers.common.common_routes import object_storage_router
from app.services.db.material_service import upload_material_to_object_storage
from app.services.db.converter import convert_to_pdf
from app.services.db.qdrant_service import qdrant_add_pdf_to_storage
from app.models.s3_models import UploadMaterialResponse
from app.models.qdrant_models import AddPDFRequest

logger = logging.getLogger(__name__)

@object_storage_router.post("/", response_model=UploadMaterialResponse)
async def object_upload_material_to_object_storage(
    file: UploadFile = File(...), 
    file_name: str = Form(...),
    file_extension: str = Form(...),
    folder: str = Form(...),  # Accept folder name
    collect_name: str = Form(...)
):
    """
    API endpoint to handle material uploads.
    If file is already a PDF, uploads it directly; otherwise, converts it before uploading.
    """
    try:
        # Step 1: Ensure temp upload directory exists
        temp_dir = os.path.join(os.getcwd(), "temp/uploads/")
        os.makedirs(temp_dir, exist_ok=True)
        logger.info(f"Temporary upload directory created: {temp_dir}")

        # Step 2: Save the uploaded file temporarily
        input_path = os.path.join(temp_dir, f"{file_name}.{file_extension}")
        logger.info(f"Saving file to: {input_path}")
        with open(input_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Step 3: Check if the file was written
        if not os.path.exists(input_path):
            logger.error(f"Failed to write file to: {input_path}")
            raise HTTPException(status_code=500, detail="Failed to write file.")

        # Step 4: Convert to PDF if needed
        if file_extension.lower() == "pdf":
            logger.info(f"File {file_name} is already a PDF. Skipping conversion.")
            output_filename = f"{file_name}"
            pdf_dir = os.path.join(os.getcwd(), f"temp/local_storage/{folder}")
            os.makedirs(pdf_dir, exist_ok=True)
            pdf_path = os.path.join(pdf_dir, output_filename)
            # Since the file stream is already consumed, we read from the saved file
            with open(input_path, "rb") as in_buffer:
                with open(pdf_path, "wb") as out_buffer:
                    shutil.copyfileobj(in_buffer, out_buffer)
                    
            pdf_path = os.path.join(f"temp/local_storage/{folder}", output_filename)
          
        else:
            pdf_path = convert_to_pdf(file_name, input_path, file_extension, f"temp/local_storage/{folder}")

        # Step 5: Ensure the file exists before uploading
        if not os.path.exists(pdf_path):
            logger.error(f"Converted file not found: {pdf_path}")
            raise HTTPException(status_code=500, detail="PDF conversion failed. File missing.")

        # Step 6: Upload to Wasabi (S3-compatible storage)
        # TODO: Add bucket name when expanding to other schools
        s3_msg = await upload_material_to_object_storage(file_path=pdf_path, folder=folder)
        
        # Step 7: Add to qdrant
        qdrant_request = AddPDFRequest(
            embed_model="REPLACE LATER", 
            collect_name=collect_name, 
            file_path=pdf_path, 
            file_name=file_name
        )
        await qdrant_add_pdf_to_storage(qdrant_request)

        # Step 8: Cleanup temporary files
        os.remove(input_path)

        return UploadMaterialResponse(status="success", details={"s3_msg": s3_msg})

    except Exception as e:
        logger.error(f"Error uploading file: {e}")
        raise HTTPException(status_code=500, detail=f"Error adding PDF: {str(e)}")
