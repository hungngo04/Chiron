from fastapi import HTTPException, Depends
from typing import List, Optional
from fastapi import Query

from app.routers.common.common_routes import mongo_db_router
from app.models.mongodb_models import Material

@mongo_db_router.post("/materials/", response_model=Material)
async def create_material(material: Material):
    from app.core.database import mongodb
    new_material = await mongodb.db["materials"].insert_one(material.dict())
    created_material = await mongodb.db["materials"].find_one({"_id": new_material.inserted_id})
    return created_material

@mongo_db_router.get("/materials/{material_id}", response_model=Material)
async def read_material(material_id: str):
    from app.core.database import mongodb
    material = await mongodb.db["materials"].find_one({"material_id": material_id})
    if material is not None:
        return material
    raise HTTPException(status_code=404, detail="Material not found")

@mongo_db_router.put("/materials/{material_id}", response_model=Material)
async def update_material(material_id: str, material: Material):
    from app.core.database import mongodb
    updated_result = await mongodb.db["materials"].update_one({"material_id": material_id}, {"$set": material.dict()})
    if updated_result.modified_count == 1:
        updated_material = await mongodb.db["materials"].find_one({"material_id": material_id})
        return updated_material
    raise HTTPException(status_code=404, detail="Material not found")

@mongo_db_router.delete("/materials/{material_id}", status_code=204)
async def delete_material(material_id: str):
    from app.core.database import mongodb
    delete_result = await mongodb.db["materials"].delete_one({"material_id": material_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Material not found")

@mongo_db_router.get("/materials/search/", response_model=List[Material])
async def search_materials(
    original_name: Optional[str] = Query(None, description="Search by original name"),
    modified_name: Optional[str] = Query(None, description="Search by modified name")
):
    from app.core.database import mongodb

    # Build the query dynamically based on provided parameters
    query = {}
    if original_name:
        query["original_name"] = original_name
    if modified_name:
        query["modified_name"] = modified_name

    # Optionally, you could decide to return an error if no search criteria were provided:
    if not query:
        raise HTTPException(status_code=400, detail="At least one search parameter must be provided.")

    # Retrieve the materials that match the query (limit to 100 results)
    materials = await mongodb.db["materials"].find(query).to_list(length=100)
    if materials:
        return materials
    raise HTTPException(status_code=404, detail="No materials found")

@mongo_db_router.put("material/add_summarize/{material_id}/", response_model=None)
async def add_summarization_to_material(material_id: str, summarization: str):
    from app.core.database import mongodb
    result = await mongodb.db["materials"].update_one(
        {"material_id": material_id},
        {"$set": {"summarization": summarization}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail=f"Material with ID {material_id} not found")
    
    updated_material = await mongodb.db["materials"].find_one({"material_id": material_id})
    return updated_material
