import asyncio
from pymongo import MongoClient

MONGO_URI = "mongodb+srv://Duyle2005:Duy123456@cluster0.ny56s.mongodb.net/chiron_database"
client = MongoClient(MONGO_URI)
db = client["chiron_database"]

async def create_indexes():
    db["chats"].create_index("student_id")
    db["summaries"].create_index("student_id")
    print("Indexes created successfully!")

asyncio.run(create_indexes())
