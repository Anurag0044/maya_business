import asyncio
from dataclasses import dataclass
from datetime import datetime, timezone
import hashlib
import json
from typing import Any
from uuid import NAMESPACE_URL, UUID, uuid4, uuid5

from app.core.config import settings
from app.core.exceptions import AppException
from app.integrations.firebase.auth import FirebaseIdentity, _get_firebase_app


@dataclass
class StoredAuthUser:
    id: UUID
    business_id: UUID
    name: str
    email: str
    phone: str | None
    role: str
    is_active: bool
    auth_provider: str = "password"
    email_verified: bool = False
    firebase_uid: str | None = None


def _email_hash(email: str) -> str:
    return hashlib.sha256(email.strip().lower().encode("utf-8")).hexdigest()


def _bucket_name() -> str:
    explicit = (settings.firebase_storage_bucket or "").strip()
    if explicit:
        return explicit.removeprefix("gs://").strip("/")
    project = (settings.firebase_project_id or "").strip()
    if project:
        return f"{project}.firebasestorage.app"
    raise AppException(
        "Storage bucket is not configured",
        error_code="FIREBASE_STORAGE_NOT_CONFIGURED",
        status_code=503,
    )


def _user_from_record(data: dict[str, Any]) -> StoredAuthUser:
    return StoredAuthUser(
        id=UUID(str(data["id"])),
        business_id=UUID(str(data["business_id"])),
        name=str(data["name"]),
        email=str(data["email"]),
        phone=data.get("phone"),
        role=str(data.get("role") or "OWNER"),
        is_active=bool(data.get("is_active", True)),
        auth_provider=str(data.get("auth_provider") or "firebase"),
        email_verified=bool(data.get("email_verified", False)),
        firebase_uid=data.get("firebase_uid"),
    )


def _sync_custom_claims_sync(
    app: Any, uid: str, claims: dict[str, Any]
) -> None:
    try:
        from firebase_admin import auth as fb_auth

        fb_auth.set_custom_user_claims(uid, claims, app=app)
    except Exception:
        # Custom claim mirroring is non-fatal for blob/document stores.
        pass


class _FirebaseAuthBackend:
    """Stores account & tenant IDs directly on Firebase Auth user custom claims.

    Every user appears automatically in Firebase Console -> Authentication -> Users
    without requiring PostgreSQL, Cloud Firestore, or a Cloud Storage bucket.
    """

    def __init__(self) -> None:
        self.app = _get_firebase_app()
        from firebase_admin import auth as fb_auth

        self.fb_auth = fb_auth

    def _record_from_user(self, fb_user: Any) -> dict[str, Any] | None:
        claims = dict(getattr(fb_user, "custom_claims", None) or {})
        user_id = claims.get("user_id")
        business_id = claims.get("business_id")
        if not user_id or not business_id:
            return None
        email = (getattr(fb_user, "email", None) or "").strip().lower()
        provider_id = "firebase"
        if fb_user.provider_data:
            provider_id = fb_user.provider_data[0].provider_id or "firebase"
        return {
            "id": str(user_id),
            "business_id": str(business_id),
            "business_name": claims.get("business_name") or "MAYA Workspace",
            "business_type": claims.get("business_type") or "GENERAL",
            "firebase_uid": fb_user.uid,
            "name": (getattr(fb_user, "display_name", None) or email.split("@", 1)[0] or "Member"),
            "email": email,
            "phone": claims.get("phone") or getattr(fb_user, "phone_number", None),
            "role": claims.get("role") or "OWNER",
            "is_active": not bool(getattr(fb_user, "disabled", False)),
            "auth_provider": claims.get("auth_provider") or provider_id,
            "email_verified": bool(getattr(fb_user, "email_verified", False)),
        }

    def get_by_id(
        self, user_id: UUID, *, firebase_uid: str | None = None
    ) -> dict[str, Any] | None:
        if firebase_uid:
            try:
                fb_user = self.fb_auth.get_user(firebase_uid, app=self.app)
                rec = self._record_from_user(fb_user)
                if rec and rec["id"] == str(user_id):
                    return rec
            except Exception:
                return None

        # Fallback scan across Firebase Auth users if JWT lacked firebase_uid claim
        page = self.fb_auth.list_users(app=self.app)
        while page:
            for fb_user in page.users:
                rec = self._record_from_user(fb_user)
                if rec and rec["id"] == str(user_id):
                    return rec
            page = page.get_next_page()
        return None

    def get_by_firebase_uid(self, uid: str) -> dict[str, Any] | None:
        try:
            fb_user = self.fb_auth.get_user(uid, app=self.app)
        except Exception:
            return None
        return self._record_from_user(fb_user)

    def get_by_email(self, email: str) -> dict[str, Any] | None:
        try:
            fb_user = self.fb_auth.get_user_by_email(email.strip().lower(), app=self.app)
        except Exception:
            return None
        return self._record_from_user(fb_user)

    def save_user_and_indexes(self, user_record: dict[str, Any]) -> None:
        uid = str(user_record["firebase_uid"])
        claims = {
            "user_id": str(user_record["id"]),
            "business_id": str(user_record["business_id"]),
            "business_name": user_record.get("business_name") or "MAYA Workspace",
            "business_type": user_record.get("business_type") or "GENERAL",
            "role": str(user_record.get("role") or "OWNER"),
            "auth_provider": str(user_record.get("auth_provider") or "firebase"),
        }
        if user_record.get("phone"):
            claims["phone"] = str(user_record["phone"])
        self.fb_auth.set_custom_user_claims(uid, claims, app=self.app)

    def save_business(self, business_record: dict[str, Any]) -> None:
        # Stored inside user custom claims in firebase_auth mode.
        return None


class _CloudStorageBackend:
    def __init__(self) -> None:
        self.app = _get_firebase_app()
        from firebase_admin import storage

        self.bucket = storage.bucket(_bucket_name(), app=self.app)

    def _read_json(self, blob_path: str) -> dict[str, Any] | None:
        blob = self.bucket.blob(blob_path)
        if not blob.exists():
            return None
        return json.loads(blob.download_as_text(encoding="utf-8"))

    def _write_json(self, blob_path: str, payload: dict[str, Any]) -> None:
        blob = self.bucket.blob(blob_path)
        blob.upload_from_string(
            json.dumps(payload, separators=(",", ":"), sort_keys=True),
            content_type="application/json",
        )

    def get_by_id(
        self, user_id: UUID, *, firebase_uid: str | None = None
    ) -> dict[str, Any] | None:
        return self._read_json(f"accounts/users/{user_id}.json")

    def get_by_firebase_uid(self, uid: str) -> dict[str, Any] | None:
        idx = self._read_json(f"accounts/index/uid/{uid}.json")
        if not idx or not idx.get("user_id"):
            return None
        return self.get_by_id(UUID(str(idx["user_id"])))

    def get_by_email(self, email: str) -> dict[str, Any] | None:
        idx = self._read_json(f"accounts/index/email/{_email_hash(email)}.json")
        if not idx or not idx.get("user_id"):
            return None
        return self.get_by_id(UUID(str(idx["user_id"])))

    def save_user_and_indexes(self, user_record: dict[str, Any]) -> None:
        user_id = str(user_record["id"])
        uid = str(user_record["firebase_uid"])
        email = str(user_record["email"])
        business_id = str(user_record["business_id"])
        self._write_json(f"accounts/users/{user_id}.json", user_record)
        self._write_json(
            f"accounts/index/uid/{uid}.json",
            {"user_id": user_id, "business_id": business_id, "email": email},
        )
        self._write_json(
            f"accounts/index/email/{_email_hash(email)}.json",
            {"user_id": user_id, "business_id": business_id, "firebase_uid": uid},
        )
        _sync_custom_claims_sync(
            self.app,
            uid,
            {"user_id": user_id, "business_id": business_id, "role": user_record["role"]},
        )

    def save_business(self, business_record: dict[str, Any]) -> None:
        business_id = str(business_record["id"])
        self._write_json(f"accounts/businesses/{business_id}.json", business_record)


class _FirestoreBackend:
    def __init__(self) -> None:
        self.app = _get_firebase_app()
        from firebase_admin import firestore

        self.db = firestore.client(app=self.app)

    def get_by_id(
        self, user_id: UUID, *, firebase_uid: str | None = None
    ) -> dict[str, Any] | None:
        snap = self.db.collection("accounts_users").document(str(user_id)).get()
        return snap.to_dict() if snap.exists else None

    def get_by_firebase_uid(self, uid: str) -> dict[str, Any] | None:
        docs = (
            self.db.collection("accounts_users")
            .where("firebase_uid", "==", uid)
            .limit(1)
            .stream()
        )
        for doc in docs:
            return doc.to_dict()
        return None

    def get_by_email(self, email: str) -> dict[str, Any] | None:
        docs = (
            self.db.collection("accounts_users")
            .where("email", "==", email.strip().lower())
            .limit(1)
            .stream()
        )
        for doc in docs:
            return doc.to_dict()
        return None

    def save_user_and_indexes(self, user_record: dict[str, Any]) -> None:
        self.db.collection("accounts_users").document(str(user_record["id"])).set(
            user_record
        )
        _sync_custom_claims_sync(
            self.app,
            str(user_record["firebase_uid"]),
            {
                "user_id": str(user_record["id"]),
                "business_id": str(user_record["business_id"]),
                "role": str(user_record["role"]),
            },
        )

    def save_business(self, business_record: dict[str, Any]) -> None:
        self.db.collection("accounts_businesses").document(
            str(business_record["id"])
        ).set(business_record)


def _get_backend():
    mode = settings.auth_storage_backend.strip().lower()
    if mode == "firestore":
        return _FirestoreBackend()
    if mode == "firebase_auth":
        return _FirebaseAuthBackend()
    return _CloudStorageBackend()


def _map_cloud_error(exc: Exception) -> AppException:
    detail = str(exc)
    if "404" in detail or "does not exist" in detail.lower() or "SERVICE_DISABLED" in detail:
        return AppException(
            "Cloud account storage is not enabled for this project yet.",
            error_code="FIREBASE_STORAGE_UNAVAILABLE",
            status_code=503,
        )
    return AppException(
        "Unable to access account storage right now.",
        error_code="ACCOUNT_STORAGE_ERROR",
        status_code=503,
    )


class FirebaseAccountStore:
    async def get_user_by_id(
        self, user_id: UUID, *, firebase_uid: str | None = None
    ) -> StoredAuthUser | None:
        def _op():
            backend = _get_backend()
            data = backend.get_by_id(user_id, firebase_uid=firebase_uid)
            return _user_from_record(data) if data else None

        try:
            return await asyncio.to_thread(_op)
        except AppException:
            raise
        except Exception as exc:
            raise _map_cloud_error(exc) from exc

    async def resolve_or_create_user(
        self,
        *,
        identity: FirebaseIdentity,
        business_name: str | None = None,
        business_type: str = "GENERAL",
        name: str | None = None,
        phone: str | None = None,
    ) -> StoredAuthUser | None:
        def _op() -> StoredAuthUser | None:
            backend = _get_backend()
            now_iso = datetime.now(timezone.utc).isoformat()
            is_auth_mode = isinstance(backend, _FirebaseAuthBackend)

            record = backend.get_by_firebase_uid(identity.uid)

            if record is None:
                if not identity.email:
                    raise AppException(
                        "Account must include an email address",
                        error_code="FIREBASE_EMAIL_REQUIRED",
                        status_code=400,
                    )

                existing_by_email = backend.get_by_email(identity.email)
                if existing_by_email is not None:
                    if not identity.email_verified:
                        raise AppException(
                            "Please verify your email address before linking your account",
                            error_code="EMAIL_NOT_VERIFIED",
                            status_code=403,
                        )
                    existing_by_email["firebase_uid"] = identity.uid
                    existing_by_email["email_verified"] = True
                    existing_by_email["auth_provider"] = identity.provider
                    existing_by_email["last_login_at"] = now_iso
                    backend.save_user_and_indexes(existing_by_email)
                    return _user_from_record(existing_by_email)

            if record is None:
                cleaned_business = (business_name or "").strip()
                if not cleaned_business:
                    return None

                assert identity.email is not None
                resolved_name = (
                    (name or "").strip()
                    or (identity.name or "").strip()
                    or identity.email.split("@", 1)[0]
                )
                resolved_phone = (phone or "").strip() or identity.phone

                if is_auth_mode:
                    user_id = uuid5(NAMESPACE_URL, f"maya-user:{identity.uid}")
                    business_id = uuid5(NAMESPACE_URL, f"maya-business:{identity.uid}")
                else:
                    user_id = uuid4()
                    business_id = uuid4()

                business_record = {
                    "id": str(business_id),
                    "name": cleaned_business,
                    "business_type": (business_type or "GENERAL").strip().upper(),
                    "owner_user_id": str(user_id),
                    "owner_firebase_uid": identity.uid,
                    "timezone": settings.timezone,
                    "is_active": True,
                    "created_at": now_iso,
                    "updated_at": now_iso,
                }
                user_record = {
                    "id": str(user_id),
                    "business_id": str(business_id),
                    "business_name": cleaned_business,
                    "business_type": business_record["business_type"],
                    "firebase_uid": identity.uid,
                    "name": resolved_name,
                    "email": identity.email,
                    "phone": resolved_phone,
                    "role": "OWNER",
                    "is_active": True,
                    "auth_provider": identity.provider,
                    "email_verified": identity.email_verified,
                    "created_at": now_iso,
                    "last_login_at": now_iso,
                }

                backend.save_business(business_record)
                backend.save_user_and_indexes(user_record)
                return _user_from_record(user_record)

            if not bool(record.get("is_active", True)):
                raise AppException(
                    "User account is inactive",
                    error_code="USER_INACTIVE",
                    status_code=403,
                )

            if identity.email_verified and not record.get("email_verified", False):
                record["email_verified"] = True
            record["last_login_at"] = now_iso
            backend.save_user_and_indexes(record)

            return _user_from_record(record)

        try:
            return await asyncio.to_thread(_op)
        except AppException:
            raise
        except Exception as exc:
            raise _map_cloud_error(exc) from exc
