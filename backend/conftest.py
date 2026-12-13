"""Shared pytest fixtures. Tests run against a real MongoDB (a throw-away `test_<name>` database)."""
from datetime import timedelta
from decimal import Decimal

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from events.models import Event

User = get_user_model()
PASSWORD = "pass12345"


def make_client(user=None) -> APIClient:
    client = APIClient()
    if user is not None:
        client.force_authenticate(user)
    return client


@pytest.fixture
def user(db):
    return User.objects.create_user("alice", password=PASSWORD)


@pytest.fixture
def other_user(db):
    return User.objects.create_user("bob", password=PASSWORD)


@pytest.fixture
def admin_user(db):
    return User.objects.create_user("root", password=PASSWORD, is_staff=True)


@pytest.fixture
def anon_client():
    return make_client()


@pytest.fixture
def client(user):
    return make_client(user)


@pytest.fixture
def other_client(other_user):
    return make_client(other_user)


@pytest.fixture
def admin_client(admin_user):
    return make_client(admin_user)


@pytest.fixture
def event(db):
    return Event.objects.create(
        code="EVT1", name="Rock Night", venue="Harbour Arena", category="concert",
        starts_at=timezone.now() + timedelta(days=5),
        ticket_price=Decimal("50.00"), seats_available=10,
    )


@pytest.fixture
def past_event(db):
    return Event.objects.create(
        code="OLD1", name="Old Play", venue="Hall", category="theatre",
        starts_at=timezone.now() - timedelta(days=1),
        ticket_price=Decimal("10.00"), seats_available=10,
    )
