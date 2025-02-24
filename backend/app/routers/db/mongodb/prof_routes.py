from fastapi import HTTPException
from typing import List

from app.routers.common.common_routes import mongo_db_router
from app.models.mongodb_models import Professor, Class
from app.core.database import mongodb

@mongo_db_router.post("/professors/", response_model=Professor)
async def create_professor(professor: Professor):
    new_professor = await mongodb.db["professors"].insert_one(professor.dict())
    created_professor = await mongodb.db["professors"].find_one({"_id": new_professor.inserted_id})
    return created_professor

@mongo_db_router.get("/professors/{prof_id}", response_model=Professor)
async def read_professor(prof_id: str):
    professor = await mongodb.db["professors"].find_one({"prof_id": prof_id})
    if professor is not None:
        return professor
    raise HTTPException(status_code=404, detail="Professor not found")

@mongo_db_router.get("/professors/{username}", response_model=Professor)
async def read_professor(username: str):
    professor = await mongodb.db["professors"].find_one({"username": username})
    if professor is not None:
        return professor
    raise HTTPException(status_code=404, detail="Professor not found")

@mongo_db_router.get("/professors/{prof_id}/classes", response_model=List[Class])
async def read_professor(prof_id: str):
    classes = await mongodb.db["classes"].find_one({"prof_id": prof_id})
    if classes is not None:
        return classes
    raise HTTPException(status_code=404, detail="Professor not found")

@mongo_db_router.put("/professors/{prof_id}", response_model=Professor)
async def update_professor(prof_id: str, professor: Professor):
    updated_result = await mongodb.db["professors"].update_one({"prof_id": prof_id}, {"$set": professor.dict()})
    if updated_result.modified_count == 1:
        updated_professor = await mongodb.db["professors"].find_one({"prof_id": prof_id})
        return updated_professor
    raise HTTPException(status_code=404, detail="Professor not found")

@mongo_db_router.delete("/professors/{prof_id}", status_code=204)
async def delete_professor(prof_id: str):
    delete_result = await mongodb.db["professors"].delete_one({"prof_id": prof_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Professor not found")
