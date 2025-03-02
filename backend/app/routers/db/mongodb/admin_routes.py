from fastapi import HTTPException, Depends

from app.routers.common.common_routes import mongo_db_router
from app.models.mongodb_models import Admin
from app.middlewares.auth import require_role
from app.core.database import mongodb

@mongo_db_router.post("/admin/", response_model=Admin)
async def create_admin(admin: Admin, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    existing_admin = await mongodb.db["admins"].find_one({"admin_id": admin.admin_id})
    if existing_admin:
        raise HTTPException(status_code=400, detail="Admin already exists")
    new_admin = await mongodb.db["admins"].insert_one(admin.dict())
    created_admin = await mongodb.db["admins"].find_one({"_id": new_admin.inserted_id})
    return created_admin

@mongo_db_router.get("/admin/{admin_id}", response_model=Admin)
async def read_admin(admin_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    admin = await mongodb.db["admins"].find_one({"admin_id": admin_id})
    if admin is not None:
        return admin
    raise HTTPException(status_code=404, detail="Admin not found")

@mongo_db_router.get("/admin/username/{username}", response_model=Admin)
async def read_admin_username(username: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    admin = await mongodb.db["admins"].find_one({"username": username})
    if admin is not None:
        return admin
    raise HTTPException(status_code=404, detail="Admin not found")

@mongo_db_router.put("/admin/{admin_id}", response_model=Admin)
async def update_admin(admin_id: str, admin: Admin, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    updated_result = await mongodb.db["admins"].update_one({"admin_id": admin_id}, {"$set": admin.dict()})
    if updated_result.modified_count == 1:
        updated_admin = await mongodb.db["admins"].find_one({"admin_id": admin_id})
        return updated_admin
    raise HTTPException(status_code=404, detail="Admin not found")

@mongo_db_router.delete("/admin/{admin_id}", status_code=204)
async def delete_admin(admin_id: str, user: dict = Depends(require_role(["professor", "student", "admin"]))):
    delete_result = await mongodb.db["admins"].delete_one({"admin_id": admin_id})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail="Admin not found")