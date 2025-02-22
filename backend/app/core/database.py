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
