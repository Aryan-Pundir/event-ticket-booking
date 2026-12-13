import pytest
from django.contrib.auth import get_user_model

pytestmark = pytest.mark.django_db
User = get_user_model()


def test_register_creates_user_with_hashed_password(anon_client):
    r = anon_client.post("/api/auth/register", {"username": "carol", "password": "s3cret-pass"}, format="json")
    assert r.status_code == 201
    assert "password" not in r.json()
    user = User.objects.get(username="carol")
    assert user.password != "s3cret-pass" and user.check_password("s3cret-pass")
    assert user.is_staff is False  # nobody can self-register as admin


def test_register_cannot_set_admin_flag(anon_client):
    anon_client.post("/api/auth/register",
                     {"username": "eve", "password": "s3cret-pass", "is_staff": True}, format="json")
    assert User.objects.get(username="eve").is_staff is False


def test_register_rejects_duplicate_username(anon_client, user):
    r = anon_client.post("/api/auth/register", {"username": "alice", "password": "s3cret-pass"}, format="json")
    assert r.status_code == 400 and "username" in r.json()


@pytest.mark.parametrize("password", ["short", "12345678"])
def test_register_rejects_weak_password(anon_client, password):
    r = anon_client.post("/api/auth/register", {"username": "dave", "password": password}, format="json")
    assert r.status_code == 400 and "password" in r.json()


def test_login_returns_tokens_and_admin_flag(anon_client, admin_user):
    r = anon_client.post("/api/auth/login", {"username": "root", "password": "pass12345"}, format="json")
    assert r.status_code == 200
    body = r.json()
    assert body["access"] and body["refresh"]
    assert body["is_admin"] is True and body["username"] == "root"


def test_login_with_wrong_password_is_rejected(anon_client, user):
    r = anon_client.post("/api/auth/login", {"username": "alice", "password": "nope"}, format="json")
    assert r.status_code == 401


def test_jwt_from_login_authenticates_protected_endpoint(anon_client, user):
    """End-to-end check that ObjectId user ids survive the JWT round trip."""
    token = anon_client.post(
        "/api/auth/login", {"username": "alice", "password": "pass12345"}, format="json"
    ).json()["access"]
    anon_client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    assert anon_client.get("/api/events").status_code == 200
    assert anon_client.get("/api/bookings/me").status_code == 200


def test_protected_endpoint_without_token_is_401(anon_client):
    assert anon_client.get("/api/events").status_code == 401
