import asyncio
from dataclasses import dataclass
import json
import threading

from app.core.config import settings
from app.core.exceptions import AppException

_APP_LOCK = threading.Lock()
_FIREBASE_APP = None


@dataclass(frozen=True)
class FirebaseIdentity:
    uid: str
    email: str | None
    email_verified: bool
    name: str | None
    phone: str | None
    provider: str


def _get_firebase_app():
    global _FIREBASE_APP
    if _FIREBASE_APP is not None:
        return _FIREBASE_APP

    with _APP_LOCK:
        if _FIREBASE_APP is not None:
            return _FIREBASE_APP

        import firebase_admin
        from firebase_admin import credentials

        if firebase_admin._apps:
            _FIREBASE_APP = firebase_admin.get_app()
            return _FIREBASE_APP

        options = (
            {"projectId": settings.firebase_project_id}
            if settings.firebase_project_id
            else None
        )

        raw_json = (settings.firebase_credentials_json or "").strip()
        cred_path = settings.resolved_firebase_credentials_path

        if raw_json:
            try:
                cred = credentials.Certificate(json.loads(raw_json))
            except Exception as exc:
                raise AppException(
                    "Invalid Firebase service account configuration",
                    error_code="FIREBASE_CONFIG_INVALID",
                    status_code=503,
                ) from exc
        elif cred_path is not None:
            if not cred_path.exists():
                raise AppException(
                    "Firebase credentials file was not found",
                    error_code="FIREBASE_CREDENTIALS_MISSING",
                    status_code=503,
                )
            cred = credentials.Certificate(str(cred_path))
        else:
            cred = credentials.ApplicationDefault()

        _FIREBASE_APP = firebase_admin.initialize_app(cred, options=options)
        return _FIREBASE_APP


async def verify_firebase_id_token(id_token: str) -> FirebaseIdentity:
    from firebase_admin import auth as fb_auth

    try:
        app = _get_firebase_app()
        decoded = await asyncio.to_thread(
            fb_auth.verify_id_token,
            id_token,
            app=app,
            check_revoked=settings.firebase_check_revoked,
        )
    except AppException:
        raise
    except fb_auth.ExpiredIdTokenError as exc:
        raise AppException(
            "Firebase session has expired. Please sign in again.",
            error_code="FIREBASE_TOKEN_EXPIRED",
            status_code=401,
        ) from exc
    except fb_auth.RevokedIdTokenError as exc:
        raise AppException(
            "Firebase session has been revoked. Please sign in again.",
            error_code="FIREBASE_TOKEN_REVOKED",
            status_code=401,
        ) from exc
    except fb_auth.InvalidIdTokenError as exc:
        raise AppException(
            "Invalid Firebase authentication token",
            error_code="INVALID_FIREBASE_TOKEN",
            status_code=401,
        ) from exc
    except fb_auth.CertificateFetchError as exc:
        raise AppException(
            "Authentication service is temporarily unavailable",
            error_code="FIREBASE_UNAVAILABLE",
            status_code=503,
        ) from exc
    except Exception as exc:
        raise AppException(
            "Unable to verify Firebase authentication token",
            error_code="FIREBASE_VERIFICATION_FAILED",
            status_code=401,
        ) from exc

    uid = str(decoded.get("uid") or decoded.get("sub") or "").strip()
    if not uid:
        raise AppException(
            "Firebase token subject is missing",
            error_code="INVALID_FIREBASE_TOKEN",
            status_code=401,
        )

    firebase_claims = decoded.get("firebase") or {}
    provider = str(firebase_claims.get("sign_in_provider") or "firebase").strip()

    email_raw = decoded.get("email")
    email = str(email_raw).strip().lower() if email_raw else None

    name_raw = decoded.get("name")
    name = str(name_raw).strip() if name_raw else None

    phone_raw = decoded.get("phone_number")
    phone = str(phone_raw).strip() if phone_raw else None

    return FirebaseIdentity(
        uid=uid,
        email=email,
        email_verified=bool(decoded.get("email_verified", False)),
        name=name,
        phone=phone,
        provider=provider,
    )
