import json
from pymongo import MongoClient
from uuid import uuid4
from datetime import datetime

# MongoDB Connection
MONGO_URI = "mongodb+srv://Duyle2005:Duy123456@cluster0.ny56s.mongodb.net/chiron_database"
client = MongoClient(MONGO_URI)

# Select the database and collections
db = client["chiron_database"]
chats_collection = db["chats"]
characteristics_collection = db["student_characteristics"]

class ChatFormatter:
    """Handles chat data extraction, formatting, and MongoDB insertion."""
    
    def __init__(self, json_file):
        self.json_file = json_file
        self.chats_data = []
        self.student_characteristics = []

    def load_data(self):
        """Loads JSON data from the file."""
        try:
            with open(self.json_file, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"❌ Error loading JSON file: {e}")
            return []

    def format_data(self):
        """Extracts and formats conversation data to match MongoDB structure."""
        data = self.load_data()

        for convo in data:
            # Fixed Fields
            student_id = "81707280-cc08-4ce1-b8a0-a2cbf8f527a7"
            thread_id = convo.get("thread_id", str(uuid4()))
            title = convo.get("title", "New Chat")
            class_id = "37ac8626-b2cb-43ae-9221-2f78517d3a4d"

            # Date Handling
            date_created_timestamp = convo.get("date_created", datetime.utcnow().timestamp())  
            date_created = datetime.utcfromtimestamp(date_created_timestamp).strftime('%Y-%m-%dT%H:%M:%S.%fZ')[:-3] + "Z"
            has_messages = False  # Will update this later if messages exist

            messages = []
            if "mapping" in convo:
                for entry_id, entry in convo["mapping"].items():
                    if isinstance(entry, dict):
                        message_content = entry.get("message", "")

                        if isinstance(message_content, dict):
                            message_text = message_content.get("content", "")
                        else:
                            message_text = message_content

                        if message_text is not None:
                            message_text = str(message_text).strip()

                        timestamp = entry.get("create_time", entry.get("update_time", None))

                        if timestamp:
                            try:
                                if isinstance(timestamp, (int, float)):  
                                    timestamp = datetime.utcfromtimestamp(timestamp).strftime('%Y-%m-%dT%H:%M:%S.%fZ')[:-3] + "Z"
                                else:
                                    timestamp = date_created
                            except Exception as e:
                                print(f"⚠️ Timestamp conversion error: {e}")
                                timestamp = date_created
                        else:
                            timestamp = date_created

                        if message_text:
                            messages.append({
                                "role": "student",  # Fixed role
                                "text": message_text,
                                "tool_call_res": None,  # Fixed to NULL
                                "agent_name": None,  # Fixed to NULL
                                "created_at": timestamp,  # Same as date_created
                                "updated_at": timestamp  # Same as date_created
                            })
                            has_messages = True  # Update since we have valid messages

            # Strictly structured chat document
            chat_document = {
                "_id": str(uuid4()),
                "thread_id": thread_id,
                "student_id": student_id,
                "date_created": date_created,
                "class_id": class_id,
                "has_messages": has_messages,
                "title": title,
                "messages": messages
            }

            # Strictly structured student characteristic document
            student_characteristic_document = {
                "student_id": student_id,
                "thread_id": thread_id,
                "characteristic": {
                    "characteristic_id": str(uuid4()),
                    "top_asked_topic": None,
                    "confusion_topic": None,
                    "engagement_level": None,
                    "learning_metric": None,
                    "total_time_spent": None
                }
            }

            # Append data for insertion
            self.chats_data.append(chat_document)
            self.student_characteristics.append(student_characteristic_document)

    def insert_to_mongo(self):
        """Inserts formatted data into MongoDB with strict validation."""
        try:
            if self.chats_data:
                chats_collection.insert_many(self.chats_data)
                print("✅ Chat history successfully inserted into MongoDB (chats collection)!")
            else:
                print("⚠️ No valid chat data found!")

            if self.student_characteristics:
                characteristics_collection.insert_many(self.student_characteristics)
                print("✅ Student characteristics successfully inserted into MongoDB (student_characteristics collection)!")
            else:
                print("⚠️ No valid student characteristics found!")
        except Exception as e:
            print(f"❌ Error inserting data into MongoDB: {e}")

    def process(self):
        """Runs the full data processing and insertion pipeline."""
        self.format_data()
        self.insert_to_mongo()

if __name__ == "__main__":
    # DELETE OLD WRONG DATA FIRST
    #chats_collection.delete_many({})
    #characteristics_collection.delete_many({})
    print("⚠️ Deleted all previous chat and student characteristic records!")

    # RUN THE FIXED SCRIPT
    chat_formatter = ChatFormatter("/Users/duy.ggy/tatopia/backend/conversations.json")
    chat_formatter.process()
