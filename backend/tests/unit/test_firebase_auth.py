from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock
from uuid import uuid4

from fastapi import FastAPI
from fastapi.testclient import TestClient
import pytest

from app.api.deps import get_auth_database, get_current_user
from app.api.v1.auth import router as auth_router
from app.core.config import settings
from app.core.exceptions import AppException
from app.core.security import create_access_token, verify_password
from app.integrations.firebase.auth import FirebaseIdentity
from app.models.business import Business
from app.models.settings import BusinessSettings
from app.models.user import User
from app.services.auth import firebase_store as firebase_store_module
from app.services.auth import service as auth_service_module


def _build_mock_db(scalar_side_effects):
    db = MagicMock()
    db.added = []
    db.committed = False

    def _add(obj):
        db.added.append(obj)

    async def _flush():
        for obj in db.added:
            if getattr(obj, "id", None) is None:
                obj.id = uuid4()
            if isinstance(obj, Business) and getattr(obj, "timezone", None) is None:
                obj.timezone = "Asia/Kolkata"

    async def _commit():
        db.committed = True

    async def _refresh(obj):
        if getattr(obj, "id", None) is None:
            obj.id = uuid4()

    db.scalar = AsyncMock(side_effect=scalar_side_effects)
    db.add = MagicMock(side_effect=_add)
    db.flush = AsyncMock(side_effect=_flush)
    db.commit = AsyncMock(side_effect=_commit)
    db.refresh = AsyncMock(side_effect=_refresh)
    return db


def _make_test_app(db):
    test_app = FastAPI()
    test_app.include_router(auth_router, prefix="/api/v1")

    @test_app.exception_handler(AppException)
    async def _exc_handler(_, exc: AppException):
        from fastapi.responses import JSONResponse

        return JSONResponse(
            status_code=exc.status_code,
            content={"success": False, "message": exc.message, "error_code": exc.error_code},
        )

    async def _override_db():
        yield db

    test_app.dependency_overrides[get_auth_database] = _override_db
    return test_app


@pytest.fixture
def postgres_auth_mode(monkeypatch):
    monkeypatch.setattr(settings, "auth_storage_backend", "postgres")


def test_firebase_new_user_without_business_requests_onboarding(
    monkeypatch, postgres_auth_mode
):
    identity = FirebaseIdentity(
        uid="fb-uid-new-1",
        email="founder@example.com",
        email_verified=True,
        name="Ava Founder",
        phone=None,
        provider="google.com",
    )
    monkeypatch.setattr(
        auth_service_module,
        "verify_firebase_id_token",
        AsyncMock(return_value=identity),
    )

    db = _build_mock_db([None, None])
    client = TestClient(_make_test_app(db))

    resp = client.post("/api/v1/auth/firebase", json={"id_token": "valid-fb-token"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["needs_onboarding"] is True
    assert body["access_token"] is None
    assert db.added == []


def test_firebase_onboarding_provisions_tenant_and_sets_cookie(
    monkeypatch, postgres_auth_mode
):
    identity = FirebaseIdentity(
        uid="fb-uid-onboard-1",
        email="owner@acme.io",
        email_verified=True,
        name="Mia Owner",
        phone="+15550100",
        provider="google.com",
    )
    monkeypatch.setattr(
        auth_service_module,
        "verify_firebase_id_token",
        AsyncMock(return_value=identity),
    )

    db = _build_mock_db([None, None])
    client = TestClient(_make_test_app(db))

    resp = client.post(
        "/api/v1/auth/firebase",
        json={
            "id_token": "valid-fb-token",
            "business_name": "Acme Clinic",
            "business_type": "healthcare",
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["needs_onboarding"] is False
    assert body["access_token"]
    assert body["refresh_token"]
    assert body["user"]["email"] == "owner@acme.io"
    assert body["user"]["role"] == "OWNER"
    assert body["user"]["auth_provider"] == "google.com"
    assert body["user"]["email_verified"] is True
    assert "maya_access_token=" in resp.headers.get("set-cookie", "")

    assert any(isinstance(o, Business) and o.name == "Acme Clinic" for o in db.added)
    assert any(isinstance(o, BusinessSettings) for o in db.added)
    created_users = [o for o in db.added if isinstance(o, User)]
    assert len(created_users) == 1
    assert created_users[0].password_hash is None
    assert created_users[0].firebase_uid == "fb-uid-onboard-1"


def test_firebase_blocks_linking_existing_account_when_email_unverified(
    monkeypatch, postgres_auth_mode
):
    existing_user = User(
        id=uuid4(),
        business_id=uuid4(),
        name="Existing User",
        email="existing@acme.io",
        password_hash="hashed",
        role="OWNER",
        is_active=True,
    )
    identity = FirebaseIdentity(
        uid="fb-uid-attacker",
        email="existing@acme.io",
        email_verified=False,
        name="Attacker",
        phone=None,
        provider="password",
    )
    monkeypatch.setattr(
        auth_service_module,
        "verify_firebase_id_token",
        AsyncMock(return_value=identity),
    )

    db = _build_mock_db([None, existing_user])
    client = TestClient(_make_test_app(db))

    resp = client.post("/api/v1/auth/firebase", json={"id_token": "unverified-token"})
    assert resp.status_code == 403
    assert resp.json()["error_code"] == "EMAIL_NOT_VERIFIED"
    assert existing_user.firebase_uid is None


def test_firebase_links_existing_account_when_email_verified(
    monkeypatch, postgres_auth_mode
):
    existing_user = User(
        id=uuid4(),
        business_id=uuid4(),
        name="Existing Owner",
        email="verified@acme.io",
        password_hash="hashed",
        role="OWNER",
        is_active=True,
        auth_provider="password",
        email_verified=False,
    )
    identity = FirebaseIdentity(
        uid="fb-uid-verified",
        email="verified@acme.io",
        email_verified=True,
        name="Existing Owner",
        phone=None,
        provider="google.com",
    )
    monkeypatch.setattr(
        auth_service_module,
        "verify_firebase_id_token",
        AsyncMock(return_value=identity),
    )

    db = _build_mock_db([None, existing_user])
    client = TestClient(_make_test_app(db))

    resp = client.post("/api/v1/auth/firebase", json={"id_token": "verified-token"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["needs_onboarding"] is False
    assert existing_user.firebase_uid == "fb-uid-verified"
    assert existing_user.auth_provider == "google.com"
    assert existing_user.email_verified is True


@pytest.mark.asyncio
async def test_get_current_user_supports_cookie_and_rejects_dev_template(
    postgres_auth_mode,
):
    user_id = uuid4()
    business_id = uuid4()
    fake_user = User(
        id=user_id,
        business_id=business_id,
        name="Cookie User",
        email="cookie@acme.io",
        password_hash=None,
        role="OWNER",
        is_active=True,
    )
    db = MagicMock()
    db.get = AsyncMock(return_value=fake_user)

    token = create_access_token(
        str(user_id), {"business_id": str(business_id), "role": "OWNER"}
    )
    req_with_cookie = SimpleNamespace(cookies={"maya_access_token": token})
    resolved = await get_current_user(req_with_cookie, credentials=None, db=db)
    assert resolved.id == user_id

    req_with_mock = SimpleNamespace(
        cookies={"maya_access_token": "dev_template_session"}
    )
    with pytest.raises(AppException) as exc_info:
        await get_current_user(req_with_mock, credentials=None, db=db)
    assert exc_info.value.status_code == 401


def test_verify_password_handles_none_hash_and_config_resolves_sa_path():
    assert verify_password("anything", None) is False
    if settings.resolved_firebase_credentials_path is not None:
        assert settings.resolved_firebase_credentials_path.exists()


def test_firebase_cloud_storage_end_to_end_without_sql(monkeypatch):
    import json

    blobs = {}

    class _FakeBlob:
        def __init__(self, path):
            self.path = path

        def exists(self):
            return self.path in blobs

        def download_as_text(self, encoding="utf-8"):
            return blobs[self.path]

        def upload_from_string(self, content, content_type="application/json"):
            blobs[self.path] = content

    class _FakeBucket:
        def blob(self, path):
            return _FakeBlob(path)

    class _FakeStorageBackend(firebase_store_module._CloudStorageBackend):
        def __init__(self):
            self.app = object()
            self.bucket = _FakeBucket()

    monkeypatch.setattr(settings, "auth_storage_backend", "firebase_storage")
    monkeypatch.setattr(firebase_store_module, "_sync_custom_claims_sync", lambda *a: None)
    monkeypatch.setattr(
        firebase_store_module, "_get_backend", lambda: _FakeStorageBackend()
    )

    identity = FirebaseIdentity(
        uid="fb-cloud-uid-1",
        email="cloudowner@maya.ai",
        email_verified=True,
        name="Cloud Owner",
        phone="+919999999999",
        provider="google.com",
    )
    monkeypatch.setattr(
        auth_service_module,
        "verify_firebase_id_token",
        AsyncMock(return_value=identity),
    )

    # No DB dependency override needed in firebase_storage mode!
    test_app = FastAPI()
    test_app.include_router(auth_router, prefix="/api/v1")
    client = TestClient(test_app)

    # 1. First sign-in without business requests onboarding
    r1 = client.post("/api/v1/auth/firebase", json={"id_token": "tok-1"})
    assert r1.status_code == 200
    assert r1.json()["needs_onboarding"] is True

    # 2. Complete onboarding -> stores JSON objects in Cloud Storage + returns JWT cookie
    r2 = client.post(
        "/api/v1/auth/firebase",
        json={
            "id_token": "tok-1",
            "business_name": "Cloud Studio",
            "business_type": "CONSULTING",
        },
    )
    assert r2.status_code == 200
    body = r2.json()
    assert body["needs_onboarding"] is False
    user_id = body["user"]["id"]
    business_id = body["user"]["business_id"]

    assert f"accounts/users/{user_id}.json" in blobs
    assert f"accounts/businesses/{business_id}.json" in blobs
    assert "accounts/index/uid/fb-cloud-uid-1.json" in blobs
    stored_biz = json.loads(blobs[f"accounts/businesses/{business_id}.json"])
    assert stored_biz["name"] == "Cloud Studio"
    assert stored_biz["owner_user_id"] == user_id

    # 3. Verify GET /api/v1/auth/me works using cookie with zero SQL
    r3 = client.get("/api/v1/auth/me")
    assert r3.status_code == 200
    assert r3.json()["id"] == user_id
    assert r3.json()["email"] == "cloudowner@maya.ai"

    # 4. Subsequent sign-in resolves existing Cloud Storage account automatically
    r4 = client.post("/api/v1/auth/firebase", json={"id_token": "tok-1"})
    assert r4.status_code == 200
    assert r4.json()["needs_onboarding"] is False
    assert r4.json()["user"]["business_id"] == business_id


def test_firebase_auth_custom_claims_mode_end_to_end_without_sql(monkeypatch):
    claims_store = {}

    class _FakeFbUser:
        def __init__(self, uid, email, display_name):
            self.uid = uid
            self.email = email
            self.display_name = display_name
            self.phone_number = None
            self.disabled = False
            self.email_verified = True
            self.provider_data = [SimpleNamespace(provider_id="google.com")]

        @property
        def custom_claims(self):
            return claims_store.get(self.uid, {})

    fake_fb_user = _FakeFbUser("fb-users-tab-1", "founder@maya.ai", "Founder")

    class _FakeFbAuth:
        def get_user(self, uid, app=None):
            assert uid == fake_fb_user.uid
            return fake_fb_user

        def get_user_by_email(self, email, app=None):
            if email == fake_fb_user.email:
                return fake_fb_user
            raise ValueError("not found")

        def set_custom_user_claims(self, uid, claims, app=None):
            claims_store[uid] = claims

    class _FakeAuthBackend(firebase_store_module._FirebaseAuthBackend):
        def __init__(self):
            self.app = object()
            self.fb_auth = _FakeFbAuth()

    monkeypatch.setattr(settings, "auth_storage_backend", "firebase_auth")
    monkeypatch.setattr(
        firebase_store_module, "_get_backend", lambda: _FakeAuthBackend()
    )

    identity = FirebaseIdentity(
        uid="fb-users-tab-1",
        email="founder@maya.ai",
        email_verified=True,
        name="Founder",
        phone=None,
        provider="google.com",
    )
    monkeypatch.setattr(
        auth_service_module,
        "verify_firebase_id_token",
        AsyncMock(return_value=identity),
    )

    test_app = FastAPI()
    test_app.include_router(auth_router, prefix="/api/v1")
    client = TestClient(test_app)

    r1 = client.post("/api/v1/auth/firebase", json={"id_token": "tok-fb-auth"})
    assert r1.status_code == 200
    assert r1.json()["needs_onboarding"] is True

    r2 = client.post(
        "/api/v1/auth/firebase",
        json={"id_token": "tok-fb-auth", "business_name": "Founder Co"},
    )
    assert r2.status_code == 200
    body = r2.json()
    assert body["needs_onboarding"] is False
    assert claims_store["fb-users-tab-1"]["business_id"] == body["user"]["business_id"]

    r3 = client.get("/api/v1/auth/me")
    assert r3.status_code == 200
    assert r3.json()["email"] == "founder@maya.ai"

    r4 = client.post("/api/v1/auth/firebase", json={"id_token": "tok-fb-auth"})
    assert r4.status_code == 200
    assert r4.json()["needs_onboarding"] is False
    assert r4.json()["user"]["business_id"] == body["user"]["business_id"]
