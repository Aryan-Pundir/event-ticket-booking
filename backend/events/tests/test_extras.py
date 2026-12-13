import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command

from events.models import Event

pytestmark = pytest.mark.django_db


def test_event_str(event):
    assert str(event) == "EVT1 - Rock Night"


def test_seed_demo_creates_accounts_and_events_and_is_repeatable():
    call_command("seed_demo")
    call_command("seed_demo")  # running twice must not duplicate anything
    User = get_user_model()
    assert Event.objects.count() == 5
    assert User.objects.filter(username="admin", is_staff=True).count() == 1
    assert User.objects.filter(username="demo", is_staff=False).count() == 1