from fastapi import APIRouter, HTTPException, Depends
from app.models.db_models import Student, Professor, Class, Chat, Material
from app.core.database import mongodb

router = APIRouter()

# Students API
@router.post("/students/")
async def create_student(student: Student):
    result = await mongodb.db["students"].insert_one(student.dict())
    return {"student_ID": str(result.inserted_id)}

@router.get("/students/{student_id}")
async def get_student(student_id: str):
    student = await mongodb.db["students"].find_one({"student_ID": student_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

# Professors API
@router.post("/professors/")
async def create_professor(professor: Professor):
    result = await mongodb.db["professors"].insert_one(professor.dict())
    return {"prof_ID": str(result.inserted_id)}

@router.get("/professors/{prof_id}")
async def get_professor(prof_id: str):
    professor = await mongodb.db["professors"].find_one({"prof_ID": prof_id})
    if not professor:
        raise HTTPException(status_code=404, detail="Professor not found")
    return professor

# Classes API
@router.post("/classes/")
async def create_class(class_obj: Class):
    result = await mongodb.db["classes"].insert_one(class_obj.dict())
    return {"class_ID": str(result.inserted_id)}

@router.get("/classes/{class_id}")
async def get_class(class_id: str):
    class_data = await mongodb.db["classes"].find_one({"class_ID": class_id})
    if not class_data:
        raise HTTPException(status_code=404, detail="Class not found")
    return class_data

# Materials API
@router.post("/materials/")
async def create_material(material: Material):
    result = await mongodb.db["materials"].insert_one(material.dict())
    return {"material_ID": str(result.inserted_id)}

@router.get("/materials/{material_id}")
async def get_material(material_id: str):
    material = await mongodb.db["materials"].find_one({"material_ID": material_id})
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    return material

# Chats API
@router.post("/chats/")
async def create_chat(chat: Chat):
    result = await mongodb.db["chats"].insert_one(chat.dict())
    return {"chat_ID": str(result.inserted_id)}

@router.get("/chats/{chat_id}")
async def get_chat(chat_id: str):
    chat = await mongodb.db["chats"].find_one({"chat_ID": chat_id})
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    return chat
