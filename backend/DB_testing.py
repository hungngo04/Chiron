from pymongo import MongoClient
from pymongo.errors import BulkWriteError

MONGO_URI = "mongodb+srv://Duyle2005:Duy123456@cluster0.ny56s.mongodb.net/chiron_database"
client = MongoClient(MONGO_URI)
db = client["chiron_database"]
collection = db["chats"]

def add_class_id_to_chats():
    try:
        # Get total count of documents without class_id
        total_docs = collection.count_documents({"class_id": {"$exists": False}})
        half_count = total_docs // 2
        
        # Get documents without class_id, sorted by some field (e.g., _id)
        docs_without_class_id = collection.find(
            {"class_id": {"$exists": False}},
            {"_id": 1}
        ).sort("_id", 1)  # Sort by _id ascending
        
        # Get the _id of the middle document
        middle_id = None
        for i, doc in enumerate(docs_without_class_id):
            if i == half_count:
                middle_id = doc["_id"]
                break
        
        if middle_id:
            # Update first half with "123"
            result1 = collection.update_many(
                {
                    "class_id": {"$exists": False},
                    "_id": {"$lte": middle_id}
                },
                {"$set": {"class_id": "123"}}
            )
            
            # Update second half with "abc"
            result2 = collection.update_many(
                {
                    "class_id": {"$exists": False},
                    "_id": {"$gt": middle_id}
                },
                {"$set": {"class_id": "abc"}}
            )
            
            print(f"First half - Modified {result1.modified_count} documents with class_id '123'")
            print(f"Second half - Modified {result2.modified_count} documents with class_id 'abc'")
            
            # Verify the update
            total_docs = collection.count_documents({})
            docs_with_123 = collection.count_documents({"class_id": "123"})
            docs_with_abc = collection.count_documents({"class_id": "abc"})
            print(f"\nVerification:")
            print(f"Total documents: {total_docs}")
            print(f"Documents with class_id '123': {docs_with_123}")
            print(f"Documents with class_id 'abc': {docs_with_abc}")
            
        else:
            print("No documents found to update")
            
    except Exception as e:
        print(f"An error occurred: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    add_class_id_to_chats()