from fastapi import HTTPException, Request, Depends
from typing import List
from pydantic import BaseModel

from app.routers.common.common_routes import mongo_db_router
from app.models.mongodb_models import Chat, ChatMessage
from app.core.database import mongodb
from app.middlewares.auth import get_current_user, require_role

@mongo_db_router.post("/chats/", response_model=Chat)
async def create_chat(chat: Chat, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    new_chat = await mongodb.db["chats"].insert_one(chat.dict())
    created_chat = await mongodb.db["chats"].find_one({"_id": new_chat.inserted_id})
    return created_chat

# TODO: Change these to make it clearer. Maybe use /chats/id/...
@mongo_db_router.get("/chats/{chat_id}", response_model=Chat)
async def read_chat(chat_id: str):
    chat = await mongodb.db["chats"].find_one({"thread_id": chat_id})
    if chat is not None:
        return chat
    raise HTTPException(status_code=404, detail="Chat not found1")

@mongo_db_router.put("/chats/{chat_id}", response_model=Chat)
async def update_chat(chat_id: str, chat: Chat):
    updated_result = await mongodb.db["chats"].update_one({"thread_id": chat_id}, {"$set": chat.dict()})
    if updated_result.modified_count == 1:
        updated_chat = await mongodb.db["chats"].find_one({"thread_id": chat_id})
        return updated_chat
    raise HTTPException(status_code=404, detail="Chat not found2")

@mongo_db_router.post("/chats/{thread_id}/message")
async def add_message_to_chat(thread_id: str, message: ChatMessage, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    update_result = await mongodb.db["chats"].update_one(
        {"thread_id": thread_id},
        {"$push": {"messages": message.dict()}}
    )

    if update_result.modified_count == 1:
        return {"status": "message added"}
    else:
        raise HTTPException(status_code=404, detail="Chat not found3")

async def get_chat_messages(thread_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    chat = await mongodb.db["chats"].find_one({"thread_id": thread_id});
    if chat is not None:
        return chat["messages"]
    raise HTTPException(status_code=404, detail="Chat not found4")
                                                              
@mongo_db_router.delete("/chats/{chat_id}", status_code=204)
async def delete_chat(chat_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    delete_result = await mongodb.db["chats"].delete_one({"thread_id": chat_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Chat not found5")


# Define a new response model with only the required fields
class ChatMetadata(BaseModel):
    title: str
    thread_id: str
    student_id: str
    class_id: str
    
@mongo_db_router.get("/chats_all", response_model=List[ChatMetadata])
async def get_chats_by_student(request: Request, user: dict = Depends(get_current_user)):
    username = user.get("username")

    # Retrieve the student ID associated with the username
    student_record = await mongodb.db["students"].find_one({"username": username})
        
    if not student_record or "student_id" not in student_record:
        raise HTTPException(status_code=404, detail="Student_id not found for this user")

    student_id = student_record["student_id"]

    # Define projection to return only the required fields
    projection = {
        "_id": 0,          # Exclude MongoDB's default _id field
        "title": 1,
        "thread_id": 1,
        "student_id": 1,
        "class_id": 1
    }

    # Retrieve chats where the student is listed, returning only projected fields
    chats = await mongodb.db["chats"].find({"student_id": student_id}, projection).to_list(None)

    if chats:
        return chats

    raise HTTPException(status_code=404, detail="No chats found for this student")

@mongo_db_router.get("/chats/{thread_id}/class_id")
async def get_class_id_from_thread(thread_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    chat = await mongodb.db["chats"].find_one(
        {"thread_id": thread_id},
        {"_id": 0, "class_id": 1}
    )
    
    if chat is not None and "class_id" in chat:
        return {"class_id": chat["class_id"]}
    
    raise HTTPException(status_code=404, detail="Chat not found or class_id not available")
