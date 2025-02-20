from pymongo import MongoClient

# Connect to MongoDB Atlas
MONGO_URI = "mongodb+srv://Duyle2005:Duy123456@cluster0.ny56s.mongodb.net/chiron_database"
client = MongoClient(MONGO_URI)

# Select database and collection
db = client["chiron_database"]
collection = db["chats"]

# Delete all documents in the "chats" collection
collection.delete_many({})

print("All previous chat data has been deleted from MongoDB!")