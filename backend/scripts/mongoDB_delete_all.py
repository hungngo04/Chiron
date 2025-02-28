# from pymongo import MongoClient

# # Connect to MongoDB Atlas
# MONGO_URI = "mongodb+srv://Duyle2005:Duy123456@cluster0.ny56s.mongodb.net/chiron_database"
# client = MongoClient(MONGO_URI)

# # Select database and collection
# db = client["chiron_database"]
# collection = db["chats"]

# # Delete all documents in the "chats" collection
# collection.delete_many({})

# print("All previous chat data has been deleted from MongoDB!")







from pymongo import MongoClient

MONGO_URI = "mongodb+srv://Duyle2005:Duy123456@cluster0.ny56s.mongodb.net/chiron_database"
client = MongoClient(MONGO_URI)

db = client["chiron_database"]
chats_collection = db["chats"]
characteristics_collection = db["student_characteristics"]

# DELETE ALL WRONG CHATS
delete_result = chats_collection.delete_many({})
print(f"Deleted {delete_result.deleted_count} incorrect chat records.")

# DELETE ALL WRONG STUDENT CHARACTERISTICS (IF NEEDED)
delete_characteristics = characteristics_collection.delete_many({})
print(f"Deleted {delete_characteristics.deleted_count} incorrect student characteristics records.")