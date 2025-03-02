from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from starlette.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.database import connect_to_mongo, close_mongo_connection
from app.routers.chatbot import chatbot_routes
from app.routers.common import common_routes
from app.routers.file_storage import file_routes
import app.routers.common.auth_routes
import app.routers.common.summary_routes
import app.routers.db.mongodb.student_routes
import app.routers.db.mongodb.prof_routes
import app.routers.db.mongodb.material_routes
import app.routers.db.mongodb.chat_routes
import app.routers.db.mongodb.class_characteristic_routes
import app.routers.db.mongodb.class_routes
import app.routers.db.mongodb.student_characteristic_routes
import app.routers.db.mongodb.compound_routes
import app.routers.db.s3_routes
import app.routers.file_storage.file_routes

app = FastAPI(
    title="TATopia backend",
    description="Best personalized AI TA in the world",
    version="1.0.0",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)

# ✅ Allow large file uploads (up to 100MB)
class LimitUploadSizeMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        content_length = request.headers.get("content-length")
        max_size = 100 * 1024 * 1024  # 100MB limit
        if content_length and int(content_length) > max_size:
            return JSONResponse(
                status_code=413,
                content={"detail": "File too large. Max size is 100MB."}
            )
        return await call_next(request)

# ✅ Enable CORS (Required for frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://www.chiron-ta.com",
        "https://chiron-ta.com",
        "http://localhost:3000",
        "http://localhost:3001",
        "https://84c6-134-82-187-206.ngrok-free.app",
        "http://127.0.0.1:3000",
    ],  # Adjust as necessary
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition", "Content-Length", "Content-Range"],
)

# ✅ Enable GZip Compression for Faster Transfers
app.add_middleware(GZipMiddleware, minimum_size=1000)

# ✅ Add the Upload Limit Middleware
app.add_middleware(LimitUploadSizeMiddleware)

# ✅ Include API Routers
app.include_router(chatbot_routes.chat_router)
app.include_router(chatbot_routes.generate_thread_id_router)
app.include_router(chatbot_routes.messages_router)
app.include_router(chatbot_routes.prompt_polishing_router)
app.include_router(common_routes.auth_router)
app.include_router(common_routes.mongo_db_router)
app.include_router(common_routes.summary_router)
app.include_router(common_routes.object_storage_router)
app.include_router(file_routes.file_loader_router)

@app.get("/")
async def root():
    return {"message": "Welcome to Chiron, the best personalized AI teaching assistant in the world!"}

@app.on_event("startup")
async def startup_event():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_event():
    await close_mongo_connection()
