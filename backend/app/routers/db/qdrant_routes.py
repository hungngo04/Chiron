import uuid

from fastapi import APIRouter, HTTPException

from app.services.db.qdrant_service import qdrant_add_pdf_to_storage
from app.models.qdrant_models import AddPDFRequest, AddPDFResponse

# TODO: DELETE WHEN RELEASE
# add_pdf_to_storage_router = APIRouter(prefix="/add_pdf_to_storage", tags=["PDF Management"])
# @add_pdf_to_storage_router.post("/", response_model=AddPDFResponse)
# async def add_pdf_to_storage(request: AddPDFRequest):
#     try:
#         result = await qdrant_add_pdf_to_storage(request)
#         return AddPDFResponse(
#             status = "success",
#             details = result
#         )
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=f"Error adding PDF: {str(e)}")
