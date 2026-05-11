from datetime import datetime, timezone
from pydantic import BaseModel, EmailStr, Field


class AdminCreate(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=8)


class AdminLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class AdminResponse(BaseModel):
    id: int
    name: str
    email: str


class CheckResponse(BaseModel):
    has_admin: bool
