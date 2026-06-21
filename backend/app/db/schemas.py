from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, datetime
from uuid import UUID

# User Schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: UUID
    created_at: datetime
    class Config:
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Activity Schemas
class ActivityCreate(BaseModel):
    category: str
    activity_type: str
    value: float
    unit: str
    date: date

class ActivityResponse(ActivityCreate):
    id: UUID
    user_id: UUID
    carbon_amount: float
    created_at: datetime
    class Config:
        from_attributes = True

# Goal Schemas
class GoalCreate(BaseModel):
    target_carbon_per_day: float
    start_date: date
    end_date: date
    is_active: bool = True

class GoalResponse(GoalCreate):
    id: UUID
    user_id: UUID
    class Config:
        from_attributes = True
