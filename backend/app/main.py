from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import connect_to_mongo, close_mongo_connection
from app.routers import qdrant_routes, material_routes, chatbot_routes, mongodb_routes,converter_routes

app = FastAPI(
    title="TATopia backend",
    description="Best personalized AI TA in the world",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],  # Adjust as necessary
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
app.include_router(mongodb_routes.chiron_db_routes)
app.include_router(converter_routes.pdf_conversion_router)


@app.get("/")
async def root():
    return {"message": "Welcome to Chiron, the best personalized AI teaching assistant in the world!"}

@app.on_event("startup")
async def startup_event():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_event():
    await close_mongo_connection()
