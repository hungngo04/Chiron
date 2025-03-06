import datetime
from fastapi import APIRouter, HTTPException, Depends, Response
from uuid import uuid4
from pydantic import BaseModel
import logging

from app.models.auth_models import LoginRequest, RegisterRequest
from app.models.mongodb_models import Student, Professor, Admin
from app.services.db.auth_db_service import get_user, update_professor_password, update_student_password
from app.middlewares.auth import hash_password, verify_password, create_access_token, require_role, get_current_user, validate_registration
from app.routers.db.mongodb.student_routes import create_student
from app.routers.db.mongodb.prof_routes import create_professor
from app.routers.db.mongodb.admin_routes import create_admin
from app.routers.common.common_routes import auth_router
from app.core.settings import DEPLOY_ENV

logger = logging.getLogger(__name__)

ACCESS_TOKEN_EXPIRE_MINUTES = 60

# Login Route
@auth_router.post("/login")
async def login(response: Response, form_data: LoginRequest):
    user = await get_user(form_data.username, form_data.role)
    # print(f"Login attempt for username: {form_data.username}")
    # print(f"Found user: {user}")
    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": user["username"], "role": user["role"]}, expires_delta=ACCESS_TOKEN_EXPIRE_MINUTES)

    cookie_params = {
        "key": "access_token",
        "value": access_token,
        "httponly": True,
        "secure": True,
        "samesite": "lax",
        "path": "/",
        "max_age": ACCESS_TOKEN_EXPIRE_MINUTES * 60 * 24 * 30
    }

    if DEPLOY_ENV == "prod":
        cookie_params["domain"] = "chiron-ta.com"

    response.set_cookie(**cookie_params)

    return {"message": "Login successful"}

# Logout Route
@auth_router.post("/logout")
async def logout(response: Response):
    cookie_params = {"key": "access_token", "path": "/"}
    
    if DEPLOY_ENV == "prod":
        cookie_params["domain"] = "chiron-ta.com"
    
    response.delete_cookie(**cookie_params)
    return {"message": "Logged out"}

class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str

# Change password
@auth_router.post("/change_password")
async def change_password(
    change_req: ChangePasswordRequest, 
    user: dict = Depends(get_current_user)
):
    """
    Endpoint for students and professors to change their password.
    It first retrieves the full user record (including the hashed password)
    from the database, verifies the old password, and then updates the password.
    """
    # Retrieve the full user record from the DB
    full_user = await get_user(user["username"], user["role"])
    if not full_user:
        logger.error(f"User {user['username']} not found in database.")
        raise HTTPException(status_code=404, detail="User not found.")

    # Verify that the provided old password matches the stored password
    if not verify_password(change_req.old_password, full_user["password"]):
        logger.error(f"Password change failed for user {user['username']}: incorrect current password.")
        raise HTTPException(status_code=401, detail="Incorrect current password.")
    
    # Hash the new password
    new_hashed_password = hash_password(change_req.new_password)
    
    # Update the password based on the user's role
    role = user["role"].lower()
    update_result = None
    if role == "student":
        update_result = await update_student_password(user["username"], new_hashed_password)
    elif role == "professor":
        update_result = await update_professor_password(user["username"], new_hashed_password)
    else:
        logger.error(f"Password change attempted for unsupported role: {role}")
        raise HTTPException(status_code=400, detail="Password change not supported for this user role.")
    
    if not update_result:
        logger.error(f"Failed to update password in the database for user {user['username']}")
        raise HTTPException(status_code=500, detail="Failed to update password.")
    
    logger.info(f"Password updated successfully for user {user['username']}")
    return {"message": "Password updated successfully"}

# Student registration
@auth_router.post("/register_student")
async def register_student(register_request: RegisterRequest):
    # Validate registration data
    await validate_registration(register_request.username, register_request.password, register_request.role)
    
    if register_request.role.lower() == "student":
        new_student = Student(
            student_id=str(uuid4()),
            student_name=register_request.fullname,
            username=register_request.username,
            password=hash_password(register_request.password),  # Hash the password
            email=register_request.email,
            role=register_request.role,
            classes=[],
            characteristic_id=[]
        )
        
        # Call create_student with the Student model
        user = await create_student(student=new_student)
    
    if not user:
        raise HTTPException(
            status_code=500,
            detail="Failed to create user"
        )

    return {"message": "student user registered successfully"}

# Professor registration
@auth_router.post("/register_professor")
async def register(register_request: RegisterRequest, user: dict = Depends(require_role(["admin"]))):
    # Validate registration data
    await validate_registration(register_request.username, register_request.password, register_request.role)
    
    if register_request.role.lower() == "professor":
        new_professor = Professor(
            prof_id=str(uuid4()),
            username=register_request.username,
            password=hash_password(register_request.password),
            prof_name=register_request.fullname,
            email=register_request.email,
            role=register_request.role,
            classes=[]  # List of class_ids
        )
        
        user = await create_professor(professor=new_professor)
    
    if not user:
        raise HTTPException(
            status_code=500,
            detail="Failed to create user"
        )

    return {"message": "professor user registered successfully"}

# Endpoint to register admin
@auth_router.post("/register_admin")
async def register_admin(register_request: RegisterRequest, user: dict = Depends(require_role(["admin"]))):
    # Validate registration data
    await validate_registration(register_request.username, register_request.password, register_request.role)
    
    if register_request.role.lower() == "admin":
        new_admin = Admin(
            admin_id=str(uuid4()),
            username=register_request.username,
            password=hash_password(register_request.password),
            role=register_request.role,
        )
        
        user = await create_admin(admin=new_admin)
    
    if not user:
        raise HTTPException(
            status_code=500,
            detail="Failed to create user"
        )

    return {"message": "user registered successfully"}


# Admin Dashboard Route
@auth_router.get("/admin-test")
async def admin_dashboard(user: dict = Depends(require_role(["admin"]))):
    return {"message": "Welcome, Admin!", "user": user}

# Auth route for front-end
@auth_router.get("/me")
async def get_current_user_info(user: dict = Depends(get_current_user)):
    return user  # Returns {"username": ..., "role": ...}
