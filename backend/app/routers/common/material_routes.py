from fastapi import HTTPException

from app.routers.common.common_routes import chiron_db_routes
from app.models.db_models import Material
from app.core.database import mongodb

@chiron_db_routes.post("/materials/", response_model=Material)
async def create_material(material: Material):
    new_material = await mongodb.db["materials"].insert_one(material.dict())
    created_material = await mongodb.db["materials"].find_one({"_id": new_material.inserted_id})
    return created_material

@chiron_db_routes.get("/materials/{material_id}", response_model=Material)
async def read_material(material_id: str):
    material = await mongodb.db["materials"].find_one({"material_ID": material_id})
    if material is not None:
        return material
    raise HTTPException(status_code=404, detail="Material not found")

@chiron_db_routes.put("/materials/{material_id}", response_model=Material)
async def update_material(material_id: str, material: Material):
    updated_result = await mongodb.db["materials"].update_one({"material_ID": material_id}, {"$set": material.dict()})
    if updated_result.modified_count == 1:
        updated_material = await mongodb.db["materials"].find_one({"material_ID": material_id})
        return updated_material
    raise HTTPException(status_code=404, detail="Material not found")

@chiron_db_routes.delete("/materials/{material_id}", status_code=204)
async def delete_material(material_id: str):
    delete_result = await mongodb.db["materials"].delete_one({"material_ID": material_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Material not found")
