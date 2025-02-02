from pydantic import BaseModel
from fastapi import FastAPI, File, UploadFile, Form

# For request, we directly use FastAPI models in the routers/material.py file 
    
class UploadMaterialResponse(BaseModel):
    status: str
    details: str