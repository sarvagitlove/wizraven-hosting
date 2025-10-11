from pydantic import BaseModel, Field, validator
import re

class UserCreate(BaseModel):
    email: str = Field(..., description="Any string containing @ is accepted for testing")
    password: str = Field(..., min_length=6, description="Password must be at least 6 characters long")
    username: str | None = None
    
    @validator('email')
    def validate_email(cls, v):
        # Extremely permissive email validation for testing
        if '@' not in v:
            raise ValueError('Email must contain @ symbol')
        return v
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters long')
        return v

class UserLogin(BaseModel):
    email: str
    password: str

class UserProfile(BaseModel):
    id: str
    username: str
    email: str
    created_at: str | None = None
    updated_at: str | None = None

    class Config:
        from_attributes = True  # Updated from orm_mode
