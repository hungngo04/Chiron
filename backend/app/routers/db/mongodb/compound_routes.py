from fastapi import HTTPException, Request, Depends
from typing import List
from pydantic import BaseModel

from app.routers.common.common_routes import mongo_db_router
from app.models.mongodb_models import Student, Material
from app.middlewares.auth import require_role
from app.core.database import mongodb

@mongo_db_router.get("/compound/class_list/prof/{prof_username}")
async def get_classes_by_professor(prof_username: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    """
    Get all classes taught by a professor using their username
    """
    try:
        professor = await mongodb.db.professors.find_one({"username": prof_username})
        
        if not professor:
            raise HTTPException(status_code=404, detail=f"Professor with username {prof_username} not found")
        
        prof_id = professor.get("prof_id", "")
        cursor = mongodb.db["classes"].find({"prof_id": prof_id})
        classes_raw = await cursor.to_list(length=100)
        
        classes = []
        for class_doc in classes_raw:
            class_doc['_id'] = str(class_doc['_id'])
            classes.append(class_doc)
            
        return classes
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving classes: {str(e)}")
    
@mongo_db_router.get("/compound/class_list/student/{student_username}")
async def get_classes_by_student(student_username: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    """
    Get all classes taken by a student using their username
    """
    try:
        student = await mongodb.db["students"].find_one({"username": student_username})
        
        if not student:
            raise HTTPException(status_code=404, detail=f"Student with username {student_username} not found")
        
        class_ids = student.get("classes", [])  # List of class IDs the student is taking
        
        if not class_ids:
            return []  # Return an empty list if the student isn't enrolled in any classes

        # Fetch all class documents where class_id is in class_ids
        cursor = mongodb.db.classes.find({"class_id": {"$in": class_ids}})
        classes_raw = await cursor.to_list(length=100)  # Convert cursor to list

        # Convert ObjectId to string for JSON response
        for class_doc in classes_raw:
            class_doc["_id"] = str(class_doc["_id"])

        return classes_raw  # Return the list of classes

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving classes: {str(e)}")

@mongo_db_router.get("/compound/student_list/{prof_username}/{class_id}", response_model=List[Student])
async def get_students_by_class(prof_username: str, class_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    """
    Get all students enrolled in a specific class taught by a specific professor
    """
    try:
        # First verify the professor exists
        professor = await mongodb.db.professors.find_one({"username": prof_username})
        
        if not professor:
            raise HTTPException(status_code=404, detail=f"Professor with username {prof_username} not found")

        class_data = await mongodb.db["classes"].find_one({
            "class_id": class_id,
            "prof_id": professor.get("prof_id")
        })
        
        if not class_data:
            raise HTTPException(
                status_code=404, 
                detail=f"Class with ID {class_id} not found or does not belong to professor {prof_username}"
            )
        
        cursor = mongodb.db.students.find({"classes": class_id})
        students = await cursor.to_list(length=500)
        
        if not students:
            return []
            
        return students
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving students: {str(e)}")

@mongo_db_router.get("/compound/chat_list/{username}")
async def get_chats_by_username(username: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    student = await mongodb.db["students"].find_one({"username": username})
    
    if not student:
        raise HTTPException(status_code=404, detail=f"Student with username {username} not found")
    
    student_id = student["student_id"]
    cursor = mongodb.db["chats"].find({"student_id": student_id})
    chats = await cursor.to_list(length=100)

    return {"chats": chats, "count": len(chats)}

@mongo_db_router.get("/compound/prof_name/{class_id}")
async def get_qdrant_collection_name(class_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    """
    Get the professor's name for a given class ID, which is used as a Qdrant collection name
    """
    try:
        class_doc = await mongodb.db["classes"].find_one({"class_id": class_id})
        
        if not class_doc:
            raise HTTPException(status_code=404, detail=f"Class with ID {class_id} not found")
        
        prof_id = class_doc.get("prof_id")

        professor = await mongodb.db["professors"].find_one({"prof_id": prof_id})
        
        if not professor:
            raise HTTPException(status_code=404, detail=f"Professor not found for class {class_id}")
        
        return {"collection_name": professor.get("username")}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving professor name: {str(e)}")
    
@mongo_db_router.get("/compound/material_list/{role}/{username}/{class_id}")
async def get_materials_by_class(role: str, username: str, class_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    """
    Get all materials enrolled in a specific class associated with a user
    """
    try:
        if role == "professor":
            # First verify the professor exists
            professor = await mongodb.db.professors.find_one({"username": username})
            
            if not professor:
                raise HTTPException(status_code=404, detail=f"Professor with username {username} not found")

            class_data = await mongodb.db["classes"].find_one({
                "class_id": class_id,
                "prof_id": professor.get("prof_id")
            })
                
        elif role == "student":
            # First verify the student exists
            student = await mongodb.db.students.find_one({"username": username})
            
            if not student:
                raise HTTPException(status_code=404, detail=f"Student with username {username} not found")

            class_data = await mongodb.db["classes"].find_one({
                "class_id": class_id,
                "students": {"$in": [student.get("student_id")]}
            })
            
        else:
            raise HTTPException(status_code=400, detail="Invalid role. Must be 'professor' or 'student'.")
            
        if not class_data:
            raise HTTPException(
                status_code=404, 
                detail=f"Class with ID {class_id} not found or does not belong to {username}"
            )
        
        material_ids = class_data.get("materials", [])
        
        if not material_ids:
            return []
        
        # Define projection to return only the required fields
        projection = {
            "_id": 0,          # Exclude MongoDB's default _id field
            "material_id": 1,
            "original_name": 1,
            "s3_path": 1,
        }
        
        materials_cursor = mongodb.db["materials"].find({"material_id": {"$in": material_ids}}, projection)
        materials = await materials_cursor.to_list(None)
        
        if not materials:
            return []
            
        return materials
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving students: {str(e)}")

# ADMIN endpoints

# To assign students to classes (and vice versa)
class StudentClassRequest(BaseModel):
    student_usernames: List[str]
    class_id: str

@mongo_db_router.put("/compound/admin/assign-students")
async def assign_students_to_class(request: StudentClassRequest, user: dict = Depends(require_role(["admin"]))):
    # Fetch class from MongoDB
    student_class = await mongodb.db["classes"].find_one({"class_id": request.class_id})
    if not student_class:
        raise HTTPException(status_code=404, detail="Class not found")

    student_ids = []
    
    for username in request.student_usernames:
        # Fetch each student from MongoDB
        student = await mongodb.db["students"].find_one({"username": username})
        if not student:
            raise HTTPException(status_code=404, detail=f"Student {username} not found")

        student_id = student["student_id"]
        student_ids.append(student_id)

        # Update student document: Add class_id to student's classes array if not already present
        if request.class_id not in student["classes"]:
            await mongodb.db["students"].update_one(
                {"username": username},
                {"$push": {"classes": request.class_id}}
            )

    # Update class document: Add student_ids to class's students array (avoid duplicates)
    await mongodb.db["classes"].update_one(
        {"class_id": request.class_id},
        {"$addToSet": {"students": {"$each": student_ids}}}  # Prevent duplicate student entries
    )

    return {"message": f"{len(request.student_usernames)} students successfully assigned to class"}

# To assign professors to classes (and vice versa)
class ProfessorClassRequest(BaseModel):
    professor_username: str
    class_id: str

@mongo_db_router.put("/compound/admin/assign-professor")
async def assign_professor_class(request: ProfessorClassRequest, user: dict = Depends(require_role(["admin"]))):
    # Fetch professor from MongoDB
    professor = await mongodb.db["professors"].find_one({"username": request.professor_username})
    if not professor:
        raise HTTPException(status_code=404, detail="Professor not found")
    
    # Fetch class from MongoDB
    student_class = await mongodb.db["classes"].find_one({"class_id": request.class_id})
    if not student_class:
        raise HTTPException(status_code=404, detail="Class not found")
    
    prof_id = professor["prof_id"]
    
    # Update professor document: Add class_id to professor's classes array if not already present
    if request.class_id not in professor["classes"]:
        await mongodb.db["professors"].update_one(
            {"username": request.professor_username},
            {"$push": {"classes": request.class_id}}
        )
    
    # Update class document: Set professor_id in class (assuming one professor per class)
    await mongodb.db["classes"].update_one(
        {"class_id": request.class_id},
        {"$set": {"prof_id": prof_id}}
    )
        
    return {"message": "Professor successfully assigned to class"}
