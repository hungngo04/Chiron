from motor.motor_asyncio import AsyncIOMotorClient

class MongoDB:
    client: AsyncIOMotorClient = None

mongodb = MongoDB()

MONGO_URI = "mongodb+srv://ngotienhung195:Qqf8l7lu7xYlqLZi@cluster0.ny56s.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"

async def connect_to_mongo():
    mongodb.client = AsyncIOMotorClient(MONGO_URI)
    mongodb.db = mongodb.client["tatopia_database"]

async def close_mongo_connection():
    mongodb.client.close()
