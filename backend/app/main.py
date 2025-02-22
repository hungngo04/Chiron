from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import connect_to_mongo, close_mongo_connection
from app.routers.file_storage import material_routes, qdrant_routes
from app.routers.chatbot import chatbot_routes
from app.routers.common import common_routes, auth_routes
from app.routers.common import database_routes, summary_routes
import app.routers.common.student_routes

app = FastAPI(
    title="TATopia backend",
    description="Best personalized AI TA in the world",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "https://84c6-134-82-187-206.ngrok-free.app", "http://127.0.0.1:3000"],  # Adjust as necessary
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chatbot_routes.chat_router)
app.include_router(chatbot_routes.generate_thread_id_router)
app.include_router(qdrant_routes.add_pdf_to_storage_router)
app.include_router(material_routes.bulk_upload_material_to_bulk_storage_router)
app.include_router(chatbot_routes.messages_router)
app.include_router(chatbot_routes.prompt_polishing_router)
app.include_router(auth_routes.auth_router)
app.include_router(database_routes.database_routes)
app.include_router(summary_routes.chat_routes)
app.include_router(common_routes.chiron_db_router)

@app.get("/")
async def root():
    return {"message": "Welcome to Chiron, the best personalized AI teaching assistant in the world!"}

@app.on_event("startup")
async def startup_event():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_event():
    await close_mongo_connection()

#this need to be consider 
@app.on_event("startup")
async def startup_event():
    print("Included routers:", app.routes)  # This will print all registered routes
    await connect_to_mongo()



