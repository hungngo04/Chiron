from fastapi import FastAPI
from app.routers import chatbot

app = FastAPI(
    title="TATopia backend",
    description="Best personalized AI TA in the world",
    version="1.0.0",
)

app.include_router(chatbot.router)

@app.get("/")
async def root():
    return {"message": "Welcome to TATopia, the best personalized AI teaching assistant in the world!"}
