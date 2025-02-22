from fastapi import FastAPI
from motor.motor_asyncio import AsyncIOMotorClient

app = FastAPI()

# MongoDB connection (Change the URI)
MONGO_URI = "mongodb+srv://Duyle2005:Duy123456@cluster0.ny56s.mongodb.net/test"
client = AsyncIOMotorClient(MONGO_URI)
db = client["test_database"]
collection = db["test_collection"]

@app.get("/test-await")
async def test_await():
    # Insert
    await collection.insert_one({"message": "Hello, Async MongoDB!"})
    # Retrieve
    doc = await collection.find_one({"message": "Hello, Async MongoDB!"})
    # Convert ObjectId to string
    doc["_id"] = str(doc["_id"])
    return {"status": "Success", "data": doc}
