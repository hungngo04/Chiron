from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from uuid import uuid4
from collections import Counter
import numpy as np
from datetime import datetime
from textblob import TextBlob

from app.core.database import mongodb
from app.services.chat.utils.summarization import recursive_summary, filter_top_questions
from app.routers.common.common_routes import summary_router

# Define StudentCharacteristic model
class StudentCharacteristic(BaseModel):
    characteristic_id: str = Field(default_factory=lambda: str(uuid4()))
    top_asked_topic: Optional[str] = None
    confusion_topic: Optional[str] = None
    engagement_level: Optional[str] = None
    learning_metric: Optional[str] = None  
    total_time_spent: Optional[float] = None

# Helper function to calculate engagement level and learning metric
PAGE_SIZE = 50  # Pagination limit

def calculate_engagement_and_metric(student_questions: List[str]) -> Dict[str, str]:
    engagement_level = "High" if len(student_questions) > 20 else "Medium" if len(student_questions) > 10 else "Low"
    learning_metric = "Highly Engaged Learner" if len(student_questions) > 20 else "Active Learner" if len(student_questions) > 10 else "Passive Learner"
    return {
        "engagement_level": engagement_level,
        "learning_metric": learning_metric
    }

# Update student characteristics
@summary_router.post("/students/{student_id}/characteristics")
async def store_student_characteristics(student_id: str, characteristics: StudentCharacteristic) -> Dict[str, str]:
    """Store or update student learning characteristics dynamically."""
    try:
        characteristics_data = characteristics.dict()
        characteristics_data["student_id"] = student_id
        existing_data = await mongodb.db["student_characteristics"].find_one({"student_id": student_id})
        if existing_data:
            for key, value in characteristics_data.items():
                if value is not None:
                    existing_data[key] = value
        else:
            existing_data = characteristics_data
        await mongodb.db["student_characteristics"].update_one(
            {"student_id": student_id},
            {"$set": existing_data},
            upsert=True
        )
        return {"message": "Student characteristics updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An error occurred: {str(e)}")

# Summary of student characteristics
@summary_router.get("/students/{student_id}/summary")
async def get_student_summary(student_id: str, page: int = 1) -> Dict[str, str]:
    """Fetches, summarizes, and stores student chat history with pagination."""
    try:
        cached_summary = await mongodb.db["summaries"].find_one({"student_id": student_id})
        if cached_summary:
            return {"student_id": student_id, **cached_summary}
        student_conversations = mongodb.db["chats"].find({"student_id": student_id}).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE)
        messages = []
        async for convo in student_conversations:
            messages.extend(convo.get("messages", []))
        if not messages:
            raise HTTPException(status_code=404, detail="No chat history found for this student.")
        student_questions = [msg["text"] for msg in messages if msg["role"] == "student"]
        chat_summary = await recursive_summary(messages)
        topic_count = Counter()
        for question in student_questions:
            topic_count.update(question.lower().split())
        top_asked_topic = topic_count.most_common(1)[0][0] if topic_count else "Unknown"

        def detect_confusion(messages):
            lowest_sentiment = (None, 1.0)
            for msg in messages:
                sentiment = TextBlob(msg["text"]).sentiment.polarity
                if sentiment < lowest_sentiment[1]:
                    lowest_sentiment = (msg["text"], sentiment)
            return lowest_sentiment[0] if lowest_sentiment[0] else "Unknown"

        confusion_topic = detect_confusion(messages)

        def calculate_engagement(messages):
            response_times = []
            prev_time = None
            for msg in messages:
                timestamp = datetime.strptime(msg["created_at"], "%Y-%m-%dT%H:%M:%S.%fZ")
                if prev_time:
                    response_times.append((timestamp - prev_time).total_seconds())
                prev_time = timestamp
            avg_response_time = np.mean(response_times) if response_times else float('inf')
            if avg_response_time < 10:
                return "High"
            elif avg_response_time < 30:
                return "Medium"
            return "Low"

        engagement_level = calculate_engagement(messages)

        learning_metric = "Highly Engaged Learner" if len(student_questions) > 20 else "Active Learner" if len(student_questions) > 10 else "Passive Learner"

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
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An error occurred: {str(e)}")

# Retrieve student learning progress
@summary_router.get("/students/{student_id}/learning_progress")
async def get_student_learning_progress(student_id: str) -> Dict[str, str]:
    """Retrieve a student's chat history and summarize their learning progress."""
    try:
        student_conversations = mongodb.db["chats"].find({"student_id": student_id})
        student_conversations_list = await student_conversations.to_list(length=1000)
        messages = []
        for convo in student_conversations_list:
            messages.extend(convo.get("messages", []))
        if not messages:
            raise HTTPException(status_code=404, detail="No chat history found for this student.")
        student_questions = [msg["text"] for msg in messages if msg["role"] == "student"]
        chat_summary = await recursive_summary(messages)
        topic_count = Counter()
        for question in student_questions:
            topic_count.update(question.lower().split())
        top_asked_topic = topic_count.most_common(1)[0][0] if topic_count else "Unknown"
        engagement_and_metric = calculate_engagement_and_metric(student_questions)
        return {
            "student_id": student_id,
            "top_asked_topic": top_asked_topic,
            **engagement_and_metric,
            "summary": chat_summary
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An error occurred: {str(e)}")

# Retrieve student conversation details
@summary_router.get("/students/conversations/{thread_id}/details")
async def get_student_conversation_details(thread_id: str):
    """Retrieve full conversation history & student questions from a specific conversation."""
    student_conversation = await mongodb.db["chats"].find_one({ "thread_id": thread_id })
    if not student_conversation or "messages" not in student_conversation:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    messages = student_conversation["messages"]
    student_questions = [msg["text"] for msg in messages if msg["role"] == "student"]
    
    print("STUDENT QUESTIONS =======", student_questions)
    if len(student_questions) > 15:
        n_top = 3
    elif len(student_questions) > 10:
        n_top = 2
    else:
        n_top = 1
    top_questions = await filter_top_questions(student_questions, n_top)
    conversation_summary = await recursive_summary(messages)
    
    return {
        "thread_id": thread_id,
        "summary": conversation_summary,
        "questions": top_questions
    }

# Retrieve all conversation details for a specific student
@summary_router.get("/students/{student_id}/conversation_details")
async def get_student_conversation_details(student_id: str, class_id: Optional[str] = Query(None)):
    """Retrieve all conversation details for a specific student, optionally filtering by class_id."""
    projection = {
        "_id": 0,  # Exclude MongoDB's default _id field
        "title": 1,
        "thread_id": 1,
        "class_id": 1,  # Include class_id for filtering
    }

    query = {"student_id": student_id}
    
    # If class_id is provided, filter by it
    if class_id:
        query["class_id"] = class_id

    student_conversations = await mongodb.db["chats"].find(query, projection).to_list(length=1000)
    
    if not student_conversations:
        raise HTTPException(status_code=404, detail="No conversations found.")

    return student_conversations

# Retrieve all unique class IDs
@summary_router.get("/classes")
async def get_all_classes():
    """Retrieve all unique class IDs from the chats collection."""
    class_ids = await mongodb.db["chats"].distinct("class_id")
    return {"classes": [{"class_id": class_id} for class_id in class_ids]}

# Retrieve students by class_id
@summary_router.get("/classes/{class_id}/students")
async def get_students_by_class(class_id: str):
    """Retrieve all unique student IDs for a specific class."""
    student_ids = await mongodb.db["chats"].distinct("student_id", {"class_id": class_id})
    if not student_ids:
        raise HTTPException(status_code=404, detail=f"No students found for class {class_id}")
    return {"class_id": class_id, "students": [{"student_id": student_id} for student_id in student_ids]}

# Retrieve all unique student IDs
@summary_router.get("/students")
async def get_all_students():
    """Retrieve all unique student IDs from the chats collection."""
    student_ids = await mongodb.db["chats"].distinct("student_id")
    return {"students": [{"student_id": student_id} for student_id in student_ids]}
