from fastapi import APIRouter, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_auth_database, get_current_user, get_database
from app.core.config import settings
from app.schemas.auth import (
    AuthResponse,
    FirebaseAuthRequest,
    FirebaseAuthResponse,
    LoginRequest,
    RefreshRequest,
    RegisterRequest,
    UserResponse,
)
from app.services.auth.service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _set_auth_cookie(response: Response, access_token: str) -> None:
    response.set_cookie(
        key="maya_access_token",
        value=access_token,
        httponly=True,
        secure=not settings.debug,
        samesite="lax",
        path="/",
        max_age=settings.access_token_expire_minutes * 60,
    )


@router.post("/register", response_model=AuthResponse, status_code=201)
async def register(
    payload: RegisterRequest,
    response: Response,
    db: AsyncSession = Depends(get_database),
):
    user, access_token, refresh_token = await AuthService(db).register(
        business_name=payload.business_name,
        business_type=payload.business_type,
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        password=payload.password,
    )
    _set_auth_cookie(response, access_token)

    return AuthResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user),
    )


@router.post("/login", response_model=AuthResponse)
async def login(
    payload: LoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_database),
):
    user, access_token, refresh_token = await AuthService(db).authenticate(
        email=payload.email,
        password=payload.password,
    )
    _set_auth_cookie(response, access_token)

    return AuthResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user),
    )


@router.post("/firebase", response_model=FirebaseAuthResponse)
async def firebase_auth(
    payload: FirebaseAuthRequest,
    response: Response,
    db: AsyncSession | None = Depends(get_auth_database),
):
    user, access_token, refresh_token = await AuthService(db).authenticate_firebase(
        id_token=payload.id_token,
        business_name=payload.business_name,
        business_type=payload.business_type,
        name=payload.name,
        phone=payload.phone,
    )

    if user is None or access_token is None:
        return FirebaseAuthResponse(needs_onboarding=True)

    _set_auth_cookie(response, access_token)
    return FirebaseAuthResponse(
        needs_onboarding=False,
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user),
    )


@router.post("/refresh", response_model=AuthResponse)
async def refresh(
    payload: RefreshRequest,
    response: Response,
    db: AsyncSession | None = Depends(get_auth_database),
):
    user, access_token, refresh_token = await AuthService(db).refresh(
        payload.refresh_token
    )
    _set_auth_cookie(response, access_token)

    return AuthResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user),
    )


@router.post("/logout", status_code=204)
async def logout(response: Response):
    response.delete_cookie(key="maya_access_token", path="/")


@router.get("/me", response_model=UserResponse)
async def me(
    current_user=Depends(get_current_user),
):
    return UserResponse.model_validate(current_user)
