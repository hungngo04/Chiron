from motor.motor_asyncio import AsyncIOMotorClient
from app.core.settings import APIKeySettings

class MongoDB:
    client: AsyncIOMotorClient = None

mongodb = MongoDB()

async def connect_to_mongo():
    mongodb.client = AsyncIOMotorClient(APIKeySettings().mongodb_connection_string)
    mongodb.db = mongodb.client["chiron_database"]

async def close_mongo_connection():
    mongodb.client.close()

# TODO: Create indexes for all collections to optimize queries
async def create_indexes():
    db = mongodb.db

    # await db.professor.create_index([("username", 1)], unique=True)
    # await db.professor.create_index([("prof_ID", 1)], unique=True)

  


async def connect_to_student():
    mongodb.client = AsyncIOMotorClient(APIKeySettings().mongodb_connection_string)
    mongodb.db = mongodb.client["student_database"]