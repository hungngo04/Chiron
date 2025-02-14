from fastapi import APIRouter, HTTPException, Depends

chiron_db_routes = APIRouter(prefix="/chiron_db", tags=["Chiron DB"])
