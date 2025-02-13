from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import chatbot, qdrant, material, auth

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

app.include_router(chatbot.chat_router)
app.include_router(chatbot.generate_thread_id_router)
app.include_router(qdrant.add_pdf_to_storage_router)
app.include_router(material.bulk_upload_material_to_bulk_storage_router)
app.include_router(chatbot.messages_router)
app.include_router(chatbot.prompt_polishing_router)
app.include_router(auth.auth_router)

@app.get("/")
async def root():
    return {"message": "Welcome to TATopia, the best personalized AI teaching assistant in the world!"}