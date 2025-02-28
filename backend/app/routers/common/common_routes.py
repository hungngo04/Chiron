from fastapi import APIRouter, HTTPException, Depends

# FILE FOR PUTTING COMMON ROUTES
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])
mongo_db_router = APIRouter(prefix="/mongo_db", tags=["Mongo DB"])
object_storage_router = APIRouter(prefix="/wasabi", tags=["Wasabi"])
summary_router = APIRouter(prefix="/wasabi", tags=["PDF Management"])
file_loader_router = APIRouter(prefix="/file-loader", tags=["File Loader"])
summary_router = APIRouter(prefix="/mongo_db", tags=["Summary AI"])
testing_router = APIRouter(prefix="/testing", tags=["Testing"])
