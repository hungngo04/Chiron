from fastapi import HTTPException

from app.routers.common.common_routes import chiron_db_routes
from app.models.db_models import Student
from app.core.database import mongodb

@chiron_db_routes.post("/students/", response_model=Student)
async def create_student(student: Student):
    new_student = await mongodb.db["students"].insert_one(student.dict())
    created_student = await mongodb.db["students"].find_one({"_id": new_student.inserted_id})
    return created_student

@chiron_db_routes.get("/students/{student_id}", response_model=Student)
async def read_student(student_id: str):
    student = await mongodb.db["students"].find_one({"student_ID": student_id})
    if student is not None:
        return student
    raise HTTPException(status_code=404, detail="Student not found")

@chiron_db_routes.put("/students/{student_id}", response_model=Student)
async def update_student(student_id: str, student: Student):
    updated_result = await mongodb.db["students"].update_one({"student_ID": student_id}, {"$set": student.dict()})
    if updated_result.modified_count == 1:
        updated_student = await mongodb.db["students"].find_one({"student_ID": student_id})
        return updated_student
    raise HTTPException(status_code=404, detail="Student not found")

@chiron_db_routes.delete("/students/{student_id}", status_code=204)
async def delete_student(student_id: str):
    delete_result = await mongodb.db["students"].delete_one({"student_ID": student_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Student not found")
