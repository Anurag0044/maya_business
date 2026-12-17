from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.exceptions import AppException
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
    hash_password,
    verify_password,
)
from app.integrations.firebase.auth import verify_firebase_id_token
from app.models.business import Business
from app.models.settings import BusinessSettings
from app.models.user import User
from app.services.auth.firebase_store import FirebaseAccountStore, StoredAuthUser


class AuthService:
    def __init__(self, db: AsyncSession | None = None):
        self.db = db

    async def register(
        self,
        *,
        business_name: str,
        business_type: str,
        name: str,
        email: str,
        phone: str | None,
        password: str,
    ) -> tuple[User, str, str]:
        normalized_email = email.strip().lower()

        existing = await self.db.scalar(
            select(User).where(User.email == normalized_email)
        )
        if existing:
            raise AppException(
                "An account with this email already exists",
                error_code="EMAIL_ALREADY_EXISTS",
                status_code=409,
            )

        business = Business(
            name=business_name.strip(),
            business_type=business_type.strip().upper(),
        )
        self.db.add(business)
        await self.db.flush()

        user = User(
            business_id=business.id,
            name=name.strip(),
            email=normalized_email,
            phone=phone,
            password_hash=hash_password(password),
            auth_provider="password",
            email_verified=False,
            role="OWNER",
            is_active=True,
        )
        self.db.add(user)

        business_settings = BusinessSettings(
            business_id=business.id,
            ai_enabled=True,
            voice_enabled=True,
            auto_lead_creation=True,
            auto_followups=True,
            human_handoff=True,
            default_language="en-IN",
            timezone=business.timezone,
        )
        self.db.add(business_settings)

        await self.db.commit()
        await self.db.refresh(user)

        return self._issue_tokens(user)

    async def authenticate(self, *, email: str, password: str) -> tuple[User, str, str]:
        normalized_email = email.strip().lower()

        user = await self.db.scalar(
            select(User).where(User.email == normalized_email)
        )

        if not user or not verify_password(password, user.password_hash):
            raise AppException(
                "Invalid email or password",
                error_code="INVALID_CREDENTIALS",
                status_code=401,
            )

        if not user.is_active:
            raise AppException(
                "User account is inactive",
                error_code="USER_INACTIVE",
                status_code=403,
            )

        from datetime import datetime, timezone

        user.last_login_at = datetime.now(timezone.utc)
        await self.db.commit()
        await self.db.refresh(user)

        return self._issue_tokens(user)

    async def refresh(self, refresh_token: str) -> tuple[User, str, str]:
        payload = decode_refresh_token(refresh_token)

        try:
            user_id = UUID(str(payload["sub"]))
        except ValueError as exc:
            raise AppException(
                "Invalid token subject",
                error_code="INVALID_TOKEN_SUBJECT",
                status_code=401,
            ) from exc

        if settings.auth_storage_backend != "postgres" or self.db is None:
            fb_uid = payload.get("firebase_uid")
            user = await FirebaseAccountStore().get_user_by_id(
                user_id, firebase_uid=str(fb_uid) if fb_uid else None
            )
        else:
            user = await self.db.get(User, user_id)

        if not user or not user.is_active:
            raise AppException(
                "User account is unavailable",
                error_code="USER_UNAVAILABLE",
                status_code=401,
            )

        return self._issue_tokens(user)

    async def authenticate_firebase(
        self,
        *,
        id_token: str,
        business_name: str | None = None,
        business_type: str = "GENERAL",
        name: str | None = None,
        phone: str | None = None,
    ) -> tuple[User | StoredAuthUser | None, str | None, str | None]:
        identity = await verify_firebase_id_token(id_token)

        if settings.auth_storage_backend != "postgres" or self.db is None:
            stored_user = await FirebaseAccountStore().resolve_or_create_user(
                identity=identity,
                business_name=business_name,
                business_type=business_type,
                name=name,
                phone=phone,
            )
            if stored_user is None:
                return None, None, None
            return self._issue_tokens(stored_user)

        user = await self.db.scalar(
            select(User).where(User.firebase_uid == identity.uid)
        )

        if user is None:
            if not identity.email:
                raise AppException(
                    "Firebase account must include an email address",
                    error_code="FIREBASE_EMAIL_REQUIRED",
                    status_code=400,
                )

            existing_by_email = await self.db.scalar(
                select(User).where(User.email == identity.email)
            )
            if existing_by_email is not None:
                if not identity.email_verified:
                    raise AppException(
                        "Please verify your email address before linking your account",
                        error_code="EMAIL_NOT_VERIFIED",
                        status_code=403,
                    )
                existing_by_email.firebase_uid = identity.uid
                existing_by_email.email_verified = True
                existing_by_email.auth_provider = identity.provider
                user = existing_by_email

        if user is None:
            cleaned_business = (business_name or "").strip()
            if not cleaned_business:
                return None, None, None

            assert identity.email is not None
            resolved_name = (
                (name or "").strip()
                or (identity.name or "").strip()
                or identity.email.split("@", 1)[0]
            )
            resolved_phone = (phone or "").strip() or identity.phone

            business = Business(
                name=cleaned_business,
                business_type=(business_type or "GENERAL").strip().upper(),
            )
            self.db.add(business)
            await self.db.flush()

            user = User(
                business_id=business.id,
                name=resolved_name,
                email=identity.email,
                phone=resolved_phone,
                password_hash=None,
                firebase_uid=identity.uid,
                auth_provider=identity.provider,
                email_verified=identity.email_verified,
                role="OWNER",
                is_active=True,
                last_login_at=datetime.now(timezone.utc),
            )
            self.db.add(user)

            business_settings = BusinessSettings(
                business_id=business.id,
                ai_enabled=True,
                voice_enabled=True,
                auto_lead_creation=True,
                auto_followups=True,
                human_handoff=True,
                default_language="en-IN",
                timezone=business.timezone,
            )
            self.db.add(business_settings)

            await self.db.commit()
            await self.db.refresh(user)
            return self._issue_tokens(user)

        if not user.is_active:
            raise AppException(
                "User account is inactive",
                error_code="USER_INACTIVE",
                status_code=403,
            )

        if identity.email_verified and not user.email_verified:
            user.email_verified = True
        user.last_login_at = datetime.now(timezone.utc)
        await self.db.commit()
        await self.db.refresh(user)

        return self._issue_tokens(user)

    @staticmethod
    def _issue_tokens(user: User | StoredAuthUser) -> tuple[User | StoredAuthUser, str, str]:
        claims: dict[str, str] = {
            "business_id": str(user.business_id),
            "role": user.role,
        }
        if getattr(user, "firebase_uid", None):
            claims["firebase_uid"] = str(user.firebase_uid)

        access_token = create_access_token(str(user.id), claims)
        refresh_token = create_refresh_token(str(user.id), claims)

        return user, access_token, refresh_token
