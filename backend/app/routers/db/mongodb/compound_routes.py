from fastapi import HTTPException, Request, Depends
from typing import List

from app.routers.common.common_routes import mongo_db_router
from app.models.mongodb_models import Student
from app.core.database import mongodb

@mongo_db_router.get("/compound/class_list/prof/{prof_username}")
async def get_classes_by_professor(prof_username: str):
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
async def get_classes_by_student(student_username: str):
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
async def get_students_by_class(prof_username: str, class_id: str):
    """
    Get all students enrolled in a specific class taught by a specific professor
    """
    try:
        # First verify the professor exists
        professor = await mongodb.db.professors.find_one({"username": prof_username})
        
        if not professor:
            raise HTTPException(status_code=404, detail=f"Professor with username {prof_username} not found")
        
        # Verify the class exists and belongs to this professor
        print("Class ID: \n", class_id)
        print("Prof ID: \n", professor.get("prof_id"))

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
async def get_chats_by_username(username: str):
    student = await mongodb.db["students"].find_one({"username": username})
    
    if not student:
        raise HTTPException(status_code=404, detail=f"Student with username {username} not found")
    
    student_id = student["student_id"]
    cursor = mongodb.db["chats"].find({"student_id": student_id})
    chats = await cursor.to_list(length=100)

    return {"chats": chats, "count": len(chats)}

@mongo_db_router.get("/compound/prof_name/{class_id}")
async def get_qdrant_collection_name(class_id: str):
    """
    Get the professor's name for a given class ID, which is used as a Qdrant collection name
    """
    try:
        class_doc = await mongodb.db["classes"].find_one({"class_id": class_id})
        
        if not class_doc:
            raise HTTPException(status_code=404, detail=f"Class with ID {class_id} not found")
        
        prof_id = class_doc.get("prof_id")
        print("prof - id", prof_id)

        professor = await mongodb.db["professors"].find_one({"prof_id": prof_id})
        
        if not professor:
            raise HTTPException(status_code=404, detail=f"Professor not found for class {class_id}")
        
        return {"collection_name": professor.get("username")}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving professor name: {str(e)}")
    