from pydantic import BaseModel
from typing import Dict

class UploadMaterialResponse(BaseModel):
    status: str
    details: Dict[str, str]  # ✅ Accepts a dictionary instead of a string
