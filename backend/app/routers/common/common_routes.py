from fastapi import APIRouter, HTTPException, Depends

chiron_db_router = APIRouter(prefix="/chiron_db", tags=["Chiron DB"])
