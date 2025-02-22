import datetime
from fastapi import APIRouter, HTTPException, Depends, Response
from fastapi.security import OAuth2PasswordRequestForm
from app.models.auth_model import RegisterRequest
from app.mock_db.mock_db import mock_users_db, get_user
from app.middlewares.auth import hash_password, verify_password, create_access_token, require_role, get_current_user

ACCESS_TOKEN_EXPIRE_MINUTES = 120
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])

# Login Route
@auth_router.post("/login")
async def login(response: Response, form_data: OAuth2PasswordRequestForm = Depends()):
    user = get_user(form_data.username)
    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": user["username"], "role": user["role"]}, expires_delta=ACCESS_TOKEN_EXPIRE_MINUTES)

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="None", 
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )

    return {"message": "Login successful"}

# Logout Route
@auth_router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("access_token")
    return {"message": "Logged out"}

# User Registration (Admin Only)
@auth_router.post("/register")
async def register(register_request: RegisterRequest, admin: dict = Depends(require_role(["admin"]))):
    if register_request.username in mock_users_db:
        raise HTTPException(status_code=400, detail="Username already exists")

    mock_users_db[register_request.username] = {
        "username": register_request.username,
        "password": hash_password(register_request.password),
        "email": register_request.email,
        "role": register_request.role
    }

    return {"message": "User registered successfully"}

# Admin Dashboard Route
@auth_router.get("/admin")
async def admin_dashboard(user: dict = Depends(require_role(["admin"]))):
    return {"message": "Welcome, Admin!", "user": user}

# Auth route for front-end
@auth_router.get("/me")
async def get_current_user_info(user: dict = Depends(get_current_user)):
    return user  # Returns {"username": ..., "role": ...}