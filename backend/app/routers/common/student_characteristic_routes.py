from fastapi import HTTPException

from backend.app.routers.common.common_routes import chiron_db_routes
from app.models.db_models import StudentCharacteristic
from app.core.database import mongodb

@chiron_db_routes.post("/student-characteristics/", response_model=StudentCharacteristic)
async def create_student_characteristic(characteristic: StudentCharacteristic):
    new_characteristic = await mongodb.db["student_characteristics"].insert_one(characteristic.dict())
    created_characteristic = await mongodb.db["student_characteristics"].find_one({"_id": new_characteristic.inserted_id})
    return created_characteristic

@chiron_db_routes.get("/student-characteristics/{characteristic_id}", response_model=StudentCharacteristic)
async def read_student_characteristic(characteristic_id: str):
    characteristic = await mongodb.db["student_characteristics"].find_one({"characteristic_ID": characteristic_id})
    if characteristic is not None:
        return characteristic
    raise HTTPException(status_code=404, detail="Student characteristic not found")

@chiron_db_routes.put("/student-characteristics/{characteristic_id}", response_model=StudentCharacteristic)
async def update_student_characteristic(characteristic_id: str, characteristic: StudentCharacteristic):
    updated_result = await mongodb.db["student_characteristics"].update_one({"characteristic_ID": characteristic_id}, {"$set": characteristic.dict()})
    if updated_result.modified_count == 1:
        updated_characteristic = await mongodb.db["student_characteristics"].find_one({"characteristic_ID": characteristic_id})
        return updated_characteristic
    raise HTTPException(status_code=404, detail="Student characteristic not found")

@chiron_db_routes.delete("/student-characteristics/{characteristic_id}", status_code=204)
async def delete_student_characteristic(characteristic_id: str):
    delete_result = await mongodb.db["student_characteristics"].delete_one({"characteristic_ID": characteristic_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Student characteristic not found")
