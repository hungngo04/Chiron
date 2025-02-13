from fastapi import APIRouter, HTTPException, Depends
from app.models.db_models import Student, Professor, Class, Chat, Material, StudentCharacteristic, ClassCharacteristic, ChatMessage
from app.core.database import mongodb

chiron_db_routes = APIRouter(prefix="/chiron_db", tags=["Chiron DB"])

# --- Professor Collection ---
@chiron_db_routes.post("/professors/", response_model=Professor)
async def create_professor(professor: Professor):
    new_professor = await mongodb.db["professors"].insert_one(professor.dict())
    created_professor = await mongodb.db["professors"].find_one({"_id": new_professor.inserted_id})
    return created_professor

@chiron_db_routes.get("/professors/{prof_id}", response_model=Professor)
async def read_professor(prof_id: str):
    professor = await mongodb.db["professors"].find_one({"prof_ID": prof_id})
    if professor is not None:
        return professor
    raise HTTPException(status_code=404, detail="Professor not found")

@chiron_db_routes.put("/professors/{prof_id}", response_model=Professor)
async def update_professor(prof_id: str, professor: Professor):
    updated_result = await mongodb.db["professors"].update_one({"prof_ID": prof_id}, {"$set": professor.dict()})
    if updated_result.modified_count == 1:
        updated_professor = await mongodb.db["professors"].find_one({"prof_ID": prof_id})
        return updated_professor
    raise HTTPException(status_code=404, detail="Professor not found")

@chiron_db_routes.delete("/professors/{prof_id}", status_code=204)
async def delete_professor(prof_id: str):
    delete_result = await mongodb.db["professors"].delete_one({"prof_ID": prof_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Professor not found")

# --- Student Collection ---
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

# --- Class Collection ---
@chiron_db_routes.post("/classes/", response_model=Class)
async def create_class(class_: Class):
    new_class = await mongodb.db["classes"].insert_one(class_.dict())
    created_class = await mongodb.db["classes"].find_one({"_id": new_class.inserted_id})
    return created_class

@chiron_db_routes.get("/classes/{class_id}", response_model=Class)
async def read_class(class_id: str):
    class_ = await mongodb.db["classes"].find_one({"class_ID": class_id})
    if class_ is not None:
        return class_
    raise HTTPException(status_code=404, detail="Class not found")

@chiron_db_routes.put("/classes/{class_id}", response_model=Class)
async def update_class(class_id: str, class_: Class):
    updated_result = await mongodb.db["classes"].update_one({"class_ID": class_id}, {"$set": class_.dict()})
    if updated_result.modified_count == 1:
        updated_class = await mongodb.db["classes"].find_one({"class_ID": class_id})
        return updated_class
    raise HTTPException(status_code=404, detail="Class not found")

@chiron_db_routes.delete("/classes/{class_id}", status_code=204)
async def delete_class(class_id: str):
    delete_result = await mongodb.db["classes"].delete_one({"class_ID": class_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Class not found")

# --- Chat Collection ---
@chiron_db_routes.post("/chats/", response_model=Chat)
async def create_chat(chat: Chat):
    new_chat = await mongodb.db["chats"].insert_one(chat.dict())
    created_chat = await mongodb.db["chats"].find_one({"_id": new_chat.inserted_id})
    return created_chat

@chiron_db_routes.get("/chats/{chat_id}", response_model=Chat)
async def read_chat(chat_id: str):
    chat = await mongodb.db["chats"].find_one({"thread_ID": chat_id})
    if chat is not None:
        return chat
    raise HTTPException(status_code=404, detail="Chat not found")

@chiron_db_routes.put("/chats/{chat_id}", response_model=Chat)
async def update_chat(chat_id: str, chat: Chat):
    updated_result = await mongodb.db["chats"].update_one({"thread_ID": chat_id}, {"$set": chat.dict()})
    if updated_result.modified_count == 1:
        updated_chat = await mongodb.db["chats"].find_one({"thread_ID": chat_id})
        return updated_chat
    raise HTTPException(status_code=404, detail="Chat not found")

@chiron_db_routes.post("/chats/{thread_id}/message")
async def add_message_to_chat(thread_id: str, message: ChatMessage):
    update_result = await mongodb.db["chats"].update_one(
        {"thread_ID": thread_id},
        {"$push": {"messages": message.dict()}}
    )

    if update_result.modified_count == 1:
        return {"status": "message added"}
    else:
        raise HTTPException(status_code=404, detail="Chat not found")

@chiron_db_routes.delete("/chats/{chat_id}", status_code=204)
async def delete_chat(chat_id: str):
    delete_result = await mongodb.db["chats"].delete_one({"thread_ID": chat_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Chat not found")

# --- Material Collection ---   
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

# --- StudentCharacteristic Collection ---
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

# --- ClassCharacteristic Collection ---
@chiron_db_routes.post("/class-characteristics/", response_model=ClassCharacteristic)
async def create_class_characteristic(characteristic: ClassCharacteristic):
    new_characteristic = await mongodb.db["class_characteristics"].insert_one(characteristic.dict())
    created_characteristic = await mongodb.db["class_characteristics"].find_one({"_id": new_characteristic.inserted_id})
    return created_characteristic

@chiron_db_routes.get("/class-characteristics/{class_id}", response_model=ClassCharacteristic)
async def read_class_characteristic(class_id: str):
    characteristic = await mongodb.db["class_characteristics"].find_one({"class_ID": class_id})
    if characteristic is not None:
        return characteristic
    raise HTTPException(status_code=404, detail="Class characteristic not found")

@chiron_db_routes.put("/class-characteristics/{class_id}", response_model=ClassCharacteristic)
async def update_class_characteristic(class_id: str, characteristic: ClassCharacteristic):
    updated_result = await mongodb.db["class_characteristics"].update_one({"class_ID": class_id}, {"$set": characteristic.dict()})
    if updated_result.modified_count == 1:
        updated_characteristic = await mongodb.db["class_characteristics"].find_one({"class_ID": class_id})
        return updated_characteristic
    raise HTTPException(status_code=404, detail="Class characteristic not found")

@chiron_db_routes.delete("/class-characteristics/{class_id}", status_code=204)
async def delete_class_characteristic(class_id: str):
    delete_result = await mongodb.db["class_characteristics"].delete_one({"class_ID": class_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Class characteristic not found")
