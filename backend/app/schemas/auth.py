from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class RegisterRequest(BaseModel):
    business_name: str = Field(min_length=2, max_length=255)
    business_type: str = Field(default="GENERAL", max_length=100)
    name: str = Field(min_length=2, max_length=255)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=50)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: str = Field(min_length=1)


class FirebaseAuthRequest(BaseModel):
    id_token: str = Field(min_length=1)
    business_name: str | None = Field(default=None, min_length=2, max_length=255)
    business_type: str = Field(default="GENERAL", max_length=100)
    name: str | None = Field(default=None, min_length=2, max_length=255)
    phone: str | None = Field(default=None, max_length=50)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    business_id: UUID
    name: str
    email: EmailStr
    phone: str | None
    role: str
    is_active: bool
    auth_provider: str = "password"
    email_verified: bool = False


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class FirebaseAuthResponse(BaseModel):
    needs_onboarding: bool = False
    access_token: str | None = None
    refresh_token: str | None = None
    token_type: str = "bearer"
    user: UserResponse | None = None
