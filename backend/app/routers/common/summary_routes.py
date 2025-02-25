from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from uuid import uuid4
from collections import Counter

from app.core.database import mongodb
from app.services.chat.utils.summarization import recursive_summary
from app.routers.common.common_routes import summary_router

# TODO: Make AI summary more versatile
# Define StudentCharacteristic model
class StudentCharacteristic(BaseModel):
    characteristic_id: str = Field(default_factory=lambda: str(uuid4()))
    top_asked_topic: Optional[str] = None
    confusion_topic: Optional[str] = None
    engagement_level: Optional[str] = None
    learning_metric: Optional[str] = None  
    total_time_spent: Optional[float] = None 


#update the student characteristics
@summary_router.post("/students/{student_id}/characteristics")
async def store_student_characteristics(student_id: str, characteristics: StudentCharacteristic):
    """ Store or update student learning characteristics dynamically. """

    characteristics_data = characteristics.dict()
    characteristics_data["student_id"] = student_id

    # Fetch previous data
    existing_data = await mongodb.db["student_characteristics"].find_one({"student_id": student_id})
    
    if existing_data:
        # Merge previous characteristics with new updates
        for key, value in characteristics_data.items():
            if value is not None:  # Only update non-null values
                existing_data[key] = value
    else:
        existing_data = characteristics_data

    await mongodb.db["student_characteristics"].update_one(
        {"student_id": student_id},
        {"$set": existing_data},
        upsert=True
    )

    return {"message": "Student characteristics updated successfully"}


#Summary of student characteristics

@summary_router.get("/students/{student_id}/summary")
async def get_student_summary(student_id: str):
    """ Fetches, summarizes, and stores student chat history intelligently. """

    # Check for cached summary
    cached_summary = await mongodb.db["summaries"].find_one({"student_id": student_id})
    if cached_summary:
        return {
            "student_id": student_id,
            "summary": cached_summary["summary"],
            "top_asked_topic": cached_summary.get("top_asked_topic"),
            "confusion_topic": cached_summary.get("confusion_topic"),
            "engagement_level": cached_summary.get("engagement_level"),
            "learning_metric": cached_summary.get("learning_metric")
        }

    # Retrieve all conversations of this student
    student_conversations = mongodb.db["chats"].find({"student_id": student_id})
    
    messages = []
    student_conversations_list = await student_conversations.to_list(length=1000)
    for convo in student_conversations_list:
        messages.extend(convo["messages"])

    if not messages:
        raise HTTPException(status_code=404, detail="No chat history found for this student.")

    # Extract student messages
    student_questions = [msg["text"] for msg in messages if msg["role"] == "user"]

    # Generate summary
    chat_summary = await recursive_summary(messages)

    # Extract most asked topic using frequency analysis
    topic_count = Counter()
    for question in student_questions:
        topic_count.update(question.lower().split())

    top_asked_topic = topic_count.most_common(1)[0][0] if topic_count else "Unknown"

    # Determine confusion topic (hardest questions)
    confusion_topic = student_questions[-1] if student_questions else "Unknown"

    # Engagement level based on message count
    engagement_level = (
        "High" if len(student_questions) > 20 else
        "Medium" if len(student_questions) > 10 else
        "Low"
    )

    # Learning metric heuristic
    learning_metric = (
        "Highly Engaged Learner" if len(student_questions) > 20 else
        "Active Learner" if len(student_questions) > 10 else
        "Passive Learner"
    )

    # Store the computed summary
    summary_data = {
        "summary": chat_summary,
        "top_asked_topic": top_asked_topic,
        "confusion_topic": confusion_topic,
        "engagement_level": engagement_level,
        "learning_metric": learning_metric
    }
    
    await mongodb.db["summaries"].update_one(
        {"student_id": student_id},
        {"$set": summary_data},
        upsert=True
    )

    return {"student_id": student_id, **summary_data}


#getmore specific what the question asked by the student
@summary_router.get("/students/{student_id}/conversations/{title_id}/details")
async def get_student_conversation_details(student_id: str, title_id: str):
    """ Retrieve full conversation history & student questions from a specific conversation. """

    student_conversation = await mongodb.db["chats"].find_one(
        {"student_id": student_id, "title_id": title_id}
    )

    if not student_conversation or "messages" not in student_conversation:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    messages = student_conversation["messages"]

    # Extract only student questions
    student_questions = [msg["text"] for msg in messages if msg["role"] == "student"]

    # Generate summary for this specific conversation
    conversation_summary = await recursive_summary(messages)

    return {
        "student_id": student_id,
        "title_id": title_id,
        "summary": conversation_summary,
        "questions": student_questions
    }


# retrieve all conversation titles for a specific student
@summary_router.get("/students/{student_id}/conversation_titles")
async def get_student_conversation_titles(student_id: str):
    """ Retrieve all conversation titles for a specific student. """

    student_conversations = await mongodb.db["chats"].find(
        {"student_id": student_id}, {"title_id": 1, "_id": 0}
    ).to_list(length=1000)
    if not student_conversations or len(student_conversations) == 0:
        raise HTTPException(status_code=404, detail="No conversations found.")

    titles = [convo["title_id"] for convo in student_conversations]

    return {"student_id": student_id, "conversation_titles": titles}

@summary_router.get("/classes")
async def get_all_classes():
    """ Retrieve all unique class IDs from the chats collection. """
    
    # Get distinct class_ids from the chats collection
    class_ids = await mongodb.db["chats"].distinct("class_id")
    
    # Format the response
    classes = [{"class_id": class_id} for class_id in class_ids]
    return {"classes": classes}

# Modified endpoint to get students by class_id
@summary_router.get("/classes/{class_id}/students")
async def get_students_by_class(class_id: str):
    """ Retrieve all unique student IDs for a specific class. """
    
    # Get distinct student_ids from the chats collection for the specified class
    student_ids = await mongodb.db["chats"].distinct(
        "student_id",
        {"class_id": class_id}  # Filter by class_id
    )
    
    if not student_ids:
        raise HTTPException(
            status_code=404,
            detail=f"No students found for class {class_id}"
        )
    
    # Format the response
    students = [{"student_id": student_id} for student_id in student_ids]
    return {
        "class_id": class_id,
        "students": students
    }
#retrieve all students
@summary_router.get("/students")
async def get_all_students():
    """ Retrieve all unique student IDs from the chats collection. """
    
    # Get distinct student_ids from the chats collection
    student_ids = await mongodb.db["chats"].distinct("student_id")
    
    # Format the response
    students = [{"student_id": student_id} for student_id in student_ids]
    return {"students": students}

@summary_router.get("/students/{student_id}/learning_progress")
async def get_student_learning_progress(student_id: str):
    """Retrieve a student's chat history and summarize their learning progress."""

    student_conversations = mongodb.db["chats"].find({"student_id": student_id})
    student_conversations_list = await student_conversations.to_list(length=1000)

    messages = []
    for convo in student_conversations_list:
        messages.extend(convo["messages"])

    if not messages:
        raise HTTPException(status_code=404, detail="No chat history found for this student.")

    # Extract all questions asked by the student
    student_questions = [msg["text"] for msg in messages if msg["role"] == "user"]

    # Generate a summary using advanced chunking and embedding-based summarization
    chat_summary = await recursive_summary(messages)

    # Identify the most asked topic (using NLP-based keyword extraction)
    topic_count = Counter()
    for question in student_questions:
        topic_count.update(question.lower().split())

    top_asked_topic = topic_count.most_common(1)[0][0] if topic_count else "Unknown"

    # Engagement level based on number of interactions
    engagement_level = (
        "High" if len(student_questions) > 20 else
        "Medium" if len(student_questions) > 10 else
        "Low"
    )

    # Learning metric heuristic
    learning_metric = (
        "Highly Engaged Learner" if len(student_questions) > 20 else
        "Active Learner" if len(student_questions) > 10 else
        "Passive Learner"
    )

    return {
        "student_id": student_id,
        "top_asked_topic": top_asked_topic,
        "engagement_level": engagement_level,
        "learning_metric": learning_metric,
        "summary": chat_summary
    }
