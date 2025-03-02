from fastapi import HTTPException, Depends

from app.routers.common.common_routes import mongo_db_router
from app.models.mongodb_models import StudentCharacteristic
from app.core.database import mongodb
from app.middlewares.auth import require_role

@mongo_db_router.post("/student-characteristics/", response_model=StudentCharacteristic)
async def create_student_characteristic(characteristic: StudentCharacteristic, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    new_characteristic = await mongodb.db["student_characteristics"].insert_one(characteristic.dict())
    created_characteristic = await mongodb.db["student_characteristics"].find_one({"_id": new_characteristic.inserted_id})
    return created_characteristic

@mongo_db_router.get("/student-characteristics/{characteristic_id}", response_model=StudentCharacteristic)
async def read_student_characteristic(characteristic_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    characteristic = await mongodb.db["student_characteristics"].find_one({"characteristic_id": characteristic_id})
    if characteristic is not None:
        return characteristic
    raise HTTPException(status_code=404, detail="Student characteristic not found")

@mongo_db_router.put("/student-characteristics/{characteristic_id}", response_model=StudentCharacteristic)
async def update_student_characteristic(characteristic_id: str, characteristic: StudentCharacteristic, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    updated_result = await mongodb.db["student_characteristics"].update_one({"characteristic_id": characteristic_id}, {"$set": characteristic.dict()})
    if updated_result.modified_count == 1:
        updated_characteristic = await mongodb.db["student_characteristics"].find_one({"characteristic_id": characteristic_id})
        return updated_characteristic
    raise HTTPException(status_code=404, detail="Student characteristic not found")

@mongo_db_router.delete("/student-characteristics/{characteristic_id}", status_code=204)
async def delete_student_characteristic(characteristic_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    delete_result = await mongodb.db["student_characteristics"].delete_one({"characteristic_id": characteristic_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Student characteristic not found")
