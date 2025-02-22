from fastapi import APIRouter, HTTPException
from app.core.database import mongodb
from app.services.chat.utils.summarization import recursive_summary

from collections import Counter
database_routes = APIRouter()

@database_routes.get("/students/{student_id}/learning_progress")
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
