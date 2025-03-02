from fastapi import HTTPException, Depends
from pydantic import BaseModel
from typing import List

from app.routers.common.common_routes import mongo_db_router
from app.models.mongodb_models import Class
from app.middlewares.auth import require_role
from app.core.database import mongodb

@mongo_db_router.post("/classes/", response_model=Class)
async def create_class(class_: Class, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    class_dict = class_.dict()

    # Insert class into MongoDB
    new_class = await mongodb.db["classes"].insert_one(class_dict)

    # Retrieve the newly inserted class
    created_class = await mongodb.db["classes"].find_one({"_id": new_class.inserted_id})

    if not created_class:
        raise HTTPException(status_code=500, detail="Failed to create class")

    # Update the professor's document to add the new class_id
    update_result = await mongodb.db["professors"].update_one(
        {"prof_id": class_.prof_id},
        {"$addToSet": {"classes": class_.class_id}}  # Ensure class_id is not duplicated
    )

    if update_result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Professor not found")

    return created_class

@mongo_db_router.get("/classes/{class_id}", response_model=Class)
async def read_class(class_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    class_ = await mongodb.db["classes"].find_one({"class_id": class_id})
    if class_ is not None:
        return class_
    raise HTTPException(status_code=404, detail="Class not found")

@mongo_db_router.get("/classes/name/{class_name}", response_model=Class)
async def read_class_name(class_name: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    class_ = await mongodb.db["class"].find_one({"class_name": class_name})
    if class_ is not None:
        return class_
    raise HTTPException(status_code=404, detail="Class not found")

@mongo_db_router.put("/classes/{class_id}", response_model=Class)
async def update_class(class_id: str, class_: Class, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    updated_result = await mongodb.db["classes"].update_one({"class_id": class_id}, {"$set": class_.dict()})
    if updated_result.modified_count == 1:
        updated_class = await mongodb.db["classes"].find_one({"class_id": class_id})
        return updated_class
    raise HTTPException(status_code=404, detail="Class not found")

@mongo_db_router.delete("/classes/{class_id}", status_code=204)
async def delete_class(class_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    delete_result = await mongodb.db["classes"].delete_one({"class_id": class_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Class not found")

class MaterialUpdateRequest(BaseModel):
    material_id: str

@mongo_db_router.put("/classes/{class_id}/materials", response_model=Class)
async def add_material_to_class(class_id: str, material_update: MaterialUpdateRequest, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    """Update the materials list in a class document by adding a new material_id"""
    
    class_obj = await mongodb.db["classes"].find_one({"class_id": class_id})
    if not class_obj:
        raise HTTPException(status_code=404, detail="Class not found")

    # Append the new material_id if it's not already in the list
    updated_materials = class_obj.get("materials", [])
    if material_update.material_id not in updated_materials:
        updated_materials.append(material_update.material_id)

    updated_result = await mongodb.db["classes"].update_one(
        {"class_id": class_id},
        {"$set": {"materials": updated_materials}}
    )

    if updated_result.modified_count == 1:
        updated_class = await mongodb.db["classes"].find_one({"class_id": class_id})
        return updated_class

    raise HTTPException(status_code=500, detail="Failed to update class materials")

# TODO: Need to change this if expanding to other schools
@mongo_db_router.get("/classes/admin/all", response_model=List[Class])
async def get_all_classes(user: dict = Depends(require_role(["admin"]))):
    # Fetch all classes
    classes_cursor = mongodb.db["classes"].find({}) 
    classes_list = await classes_cursor.to_list(length=None)
    
    return classes_list
    
    