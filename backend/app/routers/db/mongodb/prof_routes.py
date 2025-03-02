from fastapi import HTTPException, Depends
from typing import List

from app.routers.common.common_routes import mongo_db_router
from app.models.mongodb_models import Professor, Class
from app.core.database import mongodb
from app.middlewares.auth import require_role

#this is the route for the professor to create their own account
@mongo_db_router.post("/professors/", response_model=Professor)
async def create_professor(professor: Professor, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    new_professor = await mongodb.db["professors"].insert_one(professor.dict())
    created_professor = await mongodb.db["professors"].find_one({"_id": new_professor.inserted_id})
    return created_professor
#this is the route for the professor to get their own info
@mongo_db_router.get("/professors/{prof_id}", response_model=Professor)
async def read_professor(prof_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    professor = await mongodb.db["professors"].find_one({"prof_id": prof_id})
    if professor is not None:
        return professor
    raise HTTPException(status_code=404, detail="Professor not found")
#this is the route for the professor to get their own info by username
@mongo_db_router.get("/professors/username/{username}", response_model=Professor)
async def read_professor_username(username: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    professor = await mongodb.db["professors"].find_one({"username": username})
    if professor is not None:
        return professor
    raise HTTPException(status_code=404, detail="Professor not found")

# TODO: Remove this when not in use (replaced by compound route)
@mongo_db_router.get("/professors/{prof_id}/classes", response_model=List[Class])
async def read_professor_classes(prof_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    classes_cursor = mongodb.db["classes"].find({"prof_id": prof_id})
    classes_list = await classes_cursor.to_list(length=None)  # Convert cursor to a list

    if not classes_list:
        raise HTTPException(status_code=404, detail="No classes found for the professor")

    return classes_list  # This correctly returns a list

#this is the route for the professor to update their own info
@mongo_db_router.put("/professors/{prof_id}", response_model=Professor)
async def update_professor(prof_id: str, professor: Professor, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    updated_result = await mongodb.db["professors"].update_one({"prof_id": prof_id}, {"$set": professor.dict()})
    if updated_result.modified_count == 1:
        updated_professor = await mongodb.db["professors"].find_one({"prof_id": prof_id})
        return updated_professor
    raise HTTPException(status_code=404, detail="Professor not found")
#this is the route for the professor to delete their own account
@mongo_db_router.delete("/professors/{prof_id}", status_code=204)
async def delete_professor(prof_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    delete_result = await mongodb.db["professors"].delete_one({"prof_id": prof_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Professor not found")

# TODO: Need to change this if expanding to other schools
@mongo_db_router.get("/professors/admin/all", response_model=List[Professor])
async def get_all_professors(user: dict = Depends(require_role(["admin"]))):
    # Fetch all professors
    professors_cursor = mongodb.db["professors"].find({}) 
    professors_list = await professors_cursor.to_list(length=None)
    
    return professors_list
