from pydantic import BaseModel

# TODO: Change filepath to file?
class AddPDFRequest(BaseModel):
    embed_model: str
    collect_name: str
    file_path: str
    
class AddPDFResponse(BaseModel):
    status: str
    details: str