import json
from pymongo import MongoClient
from uuid import uuid4
from datetime import datetime

'''
We are making this so the database is made based on the conversations.json file, the file need to be modify to the template of out data structure
'''

MONGO_URI = "mongodb+srv://Duyle2005:Duy123456@cluster0.ny56s.mongodb.net/chiron_database"
client = MongoClient(MONGO_URI)

db = client["chiron_database"]
collection = db["chats"]

class ChatCharacteristics:
    def __init__(self, title_id, student_id, thread_id, messages, total_time_spent):
        self.title_id = title_id
        self.student_id = student_id
        self.thread_id = thread_id
        self.messages = messages
        self.characteristic = {
            "characteristic_ID": str(uuid4()),
            "top_asked_topic": None,
            "confusion_topic": None,
            "engagement_level": None,
            "learning_metric": None,
            "total_time_spent": total_time_spent
        }
    
class ChatFormatter:
    """Class to handle chat data extraction and transformation."""
    
    def __init__(self, json_file):
        """Initialize with the JSON file path."""
        self.json_file = json_file
        self.formatted_data = []

    def load_data(self):
        """Load JSON data from file."""
        try:
            with open(self.json_file, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading JSON file: {e}")
            return []

    def format_data(self):
        """Extracts and formats conversation data."""
        data = self.load_data()

        for convo in data:
            student_id = "Chang Min" # after we can modify this to change with the student name.
            title_id = convo.get("title", "Unknown_Title").replace(" ", "_")
            thread_id = convo.get("conversation_id", "Unknown_Thread")
            messages = []
            total_time_spent = 0  # Placeholder for time tracking

            if "mapping" in convo:
                for entry_id, entry in convo["mapping"].items():
                    if isinstance(entry, dict):
                        message_text = entry.get("message", "")
                        
                        if isinstance(message_text, dict):
                            message_text = message_text.get("content", "")
                            
                        if message_text is not None:
                            message_text = str(message_text).strip()
                        timestamp = entry.get("create_time", None)
                        author_role = entry.get("author", "unknown")
                        message_id = entry.get("message_id", entry_id)
                        #Using the fall back content to test with the timestamp
                        timestamp = entry.get("create_time", entry.get("update_time", None))

                        if timestamp:
                            try:
                                if isinstance(timestamp, (int, float)):  
                                    timestamp = datetime.utcfromtimestamp(timestamp).isoformat()
                                else:
                                    timestamp = "Unknown_Timestamp"
                            except Exception as e:
                                print(f"⚠️ Timestamp conversion error: {e}")
                                timestamp = "Unknown_Timestamp"
                        else:
                            timestamp = "Unknown_Timestamp"

                        author_role = entry.get("author", {}).get("role", "unknown")
                        message_id = entry.get("id", entry_id)

                        # ✅ Only store messages that have content
                        if message_text and timestamp:
                            messages.append({
                                "timestamp": timestamp,
                                "text": message_text,
                                "role": author_role,
                                "thread_id": thread_id,
                                "message_id": message_id
                            })
                            

            if messages:
                self.formatted_data.append(ChatCharacteristics(title_id, student_id, thread_id, messages, total_time_spent).__dict__)
      
    def insert_to_mongo(self):
        """Inserts formatted data into MongoDB."""
        if self.formatted_data:
            collection.insert_many(self.formatted_data)
            print("Chat history successfully inserted into MongoDB!")
        else:
            print("⚠️ No valid chat data found!")

    def process(self):
        """Run the entire formatting and insertion pipeline."""
        self.format_data()
        self.insert_to_mongo()

if __name__ == "__main__":
    chat_formatter = ChatFormatter("/Users/duy.ggy/tatopia/backend/conversations.json")
    chat_formatter.process()