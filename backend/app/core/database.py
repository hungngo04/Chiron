import logging

from motor.motor_asyncio import AsyncIOMotorClient

from app.core.settings import APIKeySettings
from app.services.chat.utils import logger

logger = logging.getLogger(__name__)

class MongoDB:
    client: AsyncIOMotorClient = None

mongodb = MongoDB()

async def connect_to_mongo():
    mongodb.client = AsyncIOMotorClient(APIKeySettings().mongodb_connection_string)
    mongodb.db = mongodb.client["chiron_database"]
    await create_indexes()

async def close_mongo_connection():
    mongodb.client.close()

async def create_indexes():
    """ Create indexes for all collections to optimized queries """

    try:
        await mongodb.db.professors.create_index([("username", 1), ("role", 1)])
        
        await mongodb.db["classes"].create_index([("prof_id", 1)])
        await mongodb.db["classes"].create_index([("class_id", 1)])
        
        await mongodb.db.students.create_index([("username", 1), ("role", 1)])
        await mongodb.db.students.create_index([("student_id", 1)])
        await mongodb.db.students.create_index([("classes", 1)])
        
        await mongodb.db.chats.create_index([("student_id", 1)])
        await mongodb.db.chats.create_index([("class_id", 1)])
        await mongodb.db.chats.create_index([("thread_id", 1)])
        
        await mongodb.db.materials.create_index([("material_id", 1)])
        await mongodb.db.materials.create_index([("qdrant_collection_name", 1)])
        
        await mongodb.db.student_characteristics.create_index([("characteristic_id", 1)])
        await mongodb.db.class_characteristics.create_index([("class_id", 1)])
    except Exception as e:
        logger.error(f"Error creating indexes: {e}")
