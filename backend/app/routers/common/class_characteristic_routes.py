from fastapi import HTTPException

from backend.app.routers.common.common_routes import chiron_db_router
from app.models.db_models import ClassCharacteristic
from app.core.database import mongodb

@chiron_db_router.post("/class-characteristics/", response_model=ClassCharacteristic)
async def create_class_characteristic(characteristic: ClassCharacteristic):
    new_characteristic = await mongodb.db["class_characteristics"].insert_one(characteristic.dict())
    created_characteristic = await mongodb.db["class_characteristics"].find_one({"_id": new_characteristic.inserted_id})
    return created_characteristic

@chiron_db_router.get("/class-characteristics/{class_id}", response_model=ClassCharacteristic)
async def read_class_characteristic(class_id: str):
    characteristic = await mongodb.db["class_characteristics"].find_one({"class_id": class_id})
    if characteristic is not None:
        return characteristic
    raise HTTPException(status_code=404, detail="Class characteristic not found")

@chiron_db_router.put("/class-characteristics/{class_id}", response_model=ClassCharacteristic)
async def update_class_characteristic(class_id: str, characteristic: ClassCharacteristic):
    updated_result = await mongodb.db["class_characteristics"].update_one({"class_id": class_id}, {"$set": characteristic.dict()})
    if updated_result.modified_count == 1:
        updated_characteristic = await mongodb.db["class_characteristics"].find_one({"class_id": class_id})
        return updated_characteristic
    raise HTTPException(status_code=404, detail="Class characteristic not found")

@chiron_db_router.delete("/class-characteristics/{class_id}", status_code=204)
async def delete_class_characteristic(class_id: str):
    delete_result = await mongodb.db["class_characteristics"].delete_one({"class_id": class_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Class characteristic not found")
