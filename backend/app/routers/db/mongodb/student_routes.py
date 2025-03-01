from fastapi import HTTPException, Depends
from typing import List

from app.routers.common.common_routes import mongo_db_router
from app.models.mongodb_models import Student
from app.core.database import mongodb
from app.middlewares.auth import require_role

@mongo_db_router.post("/students/", response_model=Student)
async def create_student(student: Student, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    # Check if a student with the same student_id, username, or email exists
    existing_student = await mongodb.db["students"].find_one({
        "$or": [
            {"student_id": student.student_id},
            {"username": student.username},
            {"email": student.email}
        ]
    })

    if existing_student:
        raise HTTPException(status_code=400, detail="A student with this ID, username, or email already exists")

    # Insert the new student into the database
    new_student = await mongodb.db["students"].insert_one(student.dict())
    
    # Retrieve the newly created student
    created_student = await mongodb.db["students"].find_one({"_id": new_student.inserted_id})

    return created_student


@mongo_db_router.get("/students/{student_id}", response_model=Student)
async def read_student(student_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    student = await mongodb.db["students"].find_one({"student_id": student_id})
    if student is not None:
        return student
    raise HTTPException(status_code=404, detail="Student not found")

@mongo_db_router.get("/students/username/{username}", response_model=Student)
async def read_student_username(username: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    student = await mongodb.db["students"].find_one({"username": username})
    if student is not None:
        return student
    raise HTTPException(status_code=404, detail="Student not found")

@mongo_db_router.put("/students/{student_id}", response_model=Student)
async def update_student(student_id: str, student: Student, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    updated_result = await mongodb.db["students"].update_one({"student_id": student_id}, {"$set": student.dict()})
    if updated_result.modified_count == 1:
        updated_student = await mongodb.db["students"].find_one({"student_id": student_id})
        return updated_student
    raise HTTPException(status_code=404, detail="Student not found")

@mongo_db_router.delete("/students/{student_id}", status_code=204)
async def delete_student(student_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    delete_result = await mongodb.db["students"].delete_one({"student_id": student_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Student not found")


# TODO: Need to change this if expanding to other schools
@mongo_db_router.get("/students/admin/all", response_model=List[Student])
async def get_all_students(user: dict = Depends(require_role(["admin"]))):
    # Fetch all students
    students_cursor = mongodb.db["students"].find({}) 
    students_list = await students_cursor.to_list(length=None)
    
    return students_list
    
    