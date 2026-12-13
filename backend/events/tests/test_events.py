from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone

from events.models import Event

pytestmark = pytest.mark.django_db

PAYLOAD = {
    "code": "NEW1", "name": "Jazz Night", "venue": "Blue Room", "category": "concert",
    "starts_at": "2099-01-01T20:00:00Z", "ticket_price": "30.00", "seats_available": 5,
}


# ---- permissions ----------------------------------------------------------
def test_admin_can_create_event(admin_client):
    r = admin_client.post("/api/events", PAYLOAD, format="json")
    assert r.status_code == 201
    assert Event.objects.get(code="NEW1").seats_available == 5


def test_regular_user_cannot_create_update_or_delete(client, event):
    assert client.post("/api/events", PAYLOAD, format="json").status_code == 403
    assert client.patch(f"/api/events/{event.id}", {"name": "x"}, format="json").status_code == 403
    assert client.delete(f"/api/events/{event.id}").status_code == 403


def test_anonymous_cannot_list_events(anon_client):
    assert anon_client.get("/api/events").status_code == 401


# ---- unique event code ----------------------------------------------------
def test_duplicate_code_rejected_on_create(admin_client, event):
    r = admin_client.post("/api/events", {**PAYLOAD, "code": event.code}, format="json")
    assert r.status_code == 400 and "code" in r.json()
    assert Event.objects.filter(code=event.code).count() == 1


def test_duplicate_code_rejected_on_update(admin_client, event):
    admin_client.post("/api/events", PAYLOAD, format="json")
    r = admin_client.patch(f"/api/events/{event.id}", {"code": "NEW1"}, format="json")
    assert r.status_code == 400 and "code" in r.json()


def test_updating_event_keeping_its_own_code_is_allowed(admin_client, event):
    r = admin_client.patch(f"/api/events/{event.id}", {"code": event.code, "name": "Renamed"}, format="json")
    assert r.status_code == 200 and r.json()["name"] == "Renamed"


# ---- update / delete ------------------------------------------------------
def test_admin_can_update_and_delete(admin_client, event):
    assert admin_client.put(
        f"/api/events/{event.id}", {**PAYLOAD, "code": "EVT1"}, format="json"
    ).status_code == 200
    assert admin_client.delete(f"/api/events/{event.id}").status_code == 204
    assert not Event.objects.filter(pk=event.pk).exists()


def test_cannot_delete_event_that_has_bookings(admin_client, client, event):
    client.post(f"/api/events/{event.id}/book", {"tickets": 1}, format="json")
    r = admin_client.delete(f"/api/events/{event.id}")
    assert r.status_code == 400
    assert Event.objects.filter(pk=event.pk).exists()


def test_unknown_or_malformed_event_id_is_404(admin_client):
    assert admin_client.patch("/api/events/not-an-id", {"name": "x"}, format="json").status_code == 404
    assert admin_client.patch("/api/events/64b7f0000000000000000000", {"name": "x"}, format="json").status_code == 404


# ---- list & search --------------------------------------------------------
def test_list_returns_only_upcoming_events_soonest_first(client, event, past_event):
    later = Event.objects.create(
        code="LATE", name="Later", venue="V", category="sports",
        starts_at=timezone.now() + timedelta(days=30), ticket_price=Decimal("5"), seats_available=1,
    )
    codes = [e["code"] for e in client.get("/api/events").json()]
    assert codes == ["EVT1", later.code]


def test_search_by_name_and_venue_is_case_insensitive(client, event):
    assert len(client.get("/api/events/search", {"name": "rock"}).json()) == 1
    assert len(client.get("/api/events/search", {"venue": "HARBOUR"}).json()) == 1
    assert client.get("/api/events/search", {"name": "opera"}).json() == []


def test_search_by_category(client, event):
    assert len(client.get("/api/events/search", {"category": "concert"}).json()) == 1
    assert client.get("/api/events/search", {"category": "sports"}).json() == []


def test_search_by_price_range(client, event):
    assert len(client.get("/api/events/search", {"min_price": "40", "max_price": "60"}).json()) == 1
    assert client.get("/api/events/search", {"min_price": "100"}).json() == []
    assert client.get("/api/events/search", {"max_price": "10"}).json() == []


def test_search_by_date_range_includes_whole_end_day(client, event):
    day = event.starts_at.date().isoformat()
    assert len(client.get("/api/events/search", {"date_from": day, "date_to": day}).json()) == 1
    far = (event.starts_at + timedelta(days=10)).date().isoformat()
    assert client.get("/api/events/search", {"date_from": far}).json() == []


def test_search_excludes_past_events(client, past_event):
    assert client.get("/api/events/search", {"name": "Old"}).json() == []


@pytest.mark.parametrize("params", [
    {"category": "opera"}, {"min_price": "abc"}, {"date_from": "2030-13-45"},
    {"min_price": "50", "max_price": "10"}, {"date_from": "2030-02-01", "date_to": "2030-01-01"},
])
def test_search_rejects_invalid_filters(client, params):
    assert client.get("/api/events/search", params).status_code == 400


# ---- add seats ------------------------------------------------------------
def test_add_seats_is_admin_only(client, admin_client, event):
    assert client.post(f"/api/events/{event.id}/add-seats", {"seats": 5}, format="json").status_code == 403
    r = admin_client.post(f"/api/events/{event.id}/add-seats", {"seats": 5}, format="json")
    assert r.status_code == 200 and r.json()["seats_available"] == 15


@pytest.mark.parametrize("bad", [0, -3, 1.5, "ten", None, True])
def test_add_seats_rejects_invalid_amounts(admin_client, event, bad):
    r = admin_client.post(f"/api/events/{event.id}/add-seats", {"seats": bad}, format="json")
    assert r.status_code == 400
    event.refresh_from_db()
    assert event.seats_available == 10
