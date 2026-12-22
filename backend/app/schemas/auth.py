from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field

from app.models.enums import UserRole
from app.schemas.common import ORMModel


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=160)
    phone: str = Field(default="", max_length=32)
    address_line: str = Field(default="", max_length=255)
    city: str = Field(default="Dhaka", max_length=80)
    district: str = Field(default="Dhaka", max_length=80)
    postal_code: str = Field(default="", max_length=16)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=160)
    phone: str | None = Field(default=None, max_length=32)
    address_line: str | None = Field(default=None, max_length=255)
    city: str | None = Field(default=None, max_length=80)
    district: str | None = Field(default=None, max_length=80)
    postal_code: str | None = Field(default=None, max_length=16)


class UserOut(ORMModel):
    id: UUID
    email: EmailStr
    full_name: str
    phone: str
    role: UserRole
    address_line: str
    city: str
    district: str
    postal_code: str
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
