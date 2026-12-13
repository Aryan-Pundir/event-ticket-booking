"""One test per business rule from the brief."""
from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone

from bookings.models import Booking

pytestmark = pytest.mark.django_db


def book(client, event, tickets):
    return client.post(f"/api/events/{event.id}/book", {"tickets": tickets}, format="json")


# ---- booking --------------------------------------------------------------
def test_booking_reduces_seats_and_stores_the_record(client, user, event):
    r = book(client, event, 2)
    assert r.status_code == 201
    event.refresh_from_db()
    assert event.seats_available == 8
    booking = Booking.objects.get()
    assert booking.user_id == user.pk and booking.event_id == event.pk
    assert booking.tickets == 2
    assert booking.total_price == Decimal("100.00")
    assert booking.status == "confirmed" and booking.booked_at is not None


@pytest.mark.parametrize("bad", [0, -1, 2.5, "abc", "2", None, True])
def test_invalid_ticket_count_is_rejected_and_seats_unchanged(client, event, bad):
    assert book(client, event, bad).status_code == 400
    event.refresh_from_db()
    assert event.seats_available == 10
    assert Booking.objects.count() == 0


def test_cannot_book_more_than_available(client, event):
    r = book(client, event, 11)
    assert r.status_code == 400 and "tickets" in r.json()
    event.refresh_from_db()
    assert event.seats_available == 10


def test_can_book_exactly_the_remaining_seats_then_event_is_sold_out(client, other_client, event):
    assert book(client, event, 10).status_code == 201
    event.refresh_from_db()
    assert event.seats_available == 0
    assert book(other_client, event, 1).status_code == 400  # second buyer loses, no overselling


def test_cannot_book_past_event(client, past_event):
    assert book(client, past_event, 1).status_code == 400
    past_event.refresh_from_db()
    assert past_event.seats_available == 10


def test_booking_unknown_event_is_404(client):
    r = client.post("/api/events/64b7f0000000000000000000/book", {"tickets": 1}, format="json")
    assert r.status_code == 404


def test_booking_requires_login(anon_client, event):
    assert book(anon_client, event, 1).status_code == 401


def test_total_price_is_a_snapshot_of_the_price_at_booking_time(client, event):
    book(client, event, 1)
    event.ticket_price = Decimal("99.00")
    event.save()
    assert Booking.objects.get().total_price == Decimal("50.00")


# ---- cancellation ---------------------------------------------------------
def test_cancel_marks_cancelled_and_returns_seats(client, event):
    book(client, event, 3)
    booking = Booking.objects.get()
    r = client.post(f"/api/bookings/{booking.id}/cancel")
    assert r.status_code == 200 and r.json()["status"] == "cancelled"
    event.refresh_from_db(); booking.refresh_from_db()
    assert event.seats_available == 10 and booking.status == "cancelled"


def test_cannot_cancel_twice_and_seats_return_only_once(client, event):
    book(client, event, 2)
    booking = Booking.objects.get()
    assert client.post(f"/api/bookings/{booking.id}/cancel").status_code == 200
    assert client.post(f"/api/bookings/{booking.id}/cancel").status_code == 400
    event.refresh_from_db()
    assert event.seats_available == 10


def test_only_the_owner_can_cancel(client, other_client, event):
    book(client, event, 1)
    booking = Booking.objects.get()
    assert other_client.post(f"/api/bookings/{booking.id}/cancel").status_code == 403
    booking.refresh_from_db()
    assert booking.status == "confirmed"


def test_cannot_cancel_after_event_started(client, event):
    book(client, event, 1)
    booking = Booking.objects.get()
    event.starts_at = timezone.now() - timedelta(minutes=1)
    event.save()
    assert client.post(f"/api/bookings/{booking.id}/cancel").status_code == 400
    booking.refresh_from_db()
    assert booking.status == "confirmed"


def test_cancel_unknown_or_malformed_id_is_404(client):
    assert client.post("/api/bookings/64b7f0000000000000000000/cancel").status_code == 404
    assert client.post("/api/bookings/garbage/cancel").status_code == 404


# ---- my bookings ----------------------------------------------------------
def test_my_bookings_returns_only_own_bookings_with_can_cancel(client, other_client, event):
    book(client, event, 1)
    book(other_client, event, 2)
    rows = client.get("/api/bookings/me").json()
    assert len(rows) == 1
    assert rows[0]["event_name"] == "Rock Night" and rows[0]["tickets"] == 1
    assert rows[0]["can_cancel"] is True


def test_can_cancel_is_false_for_cancelled_bookings(client, event):
    book(client, event, 1)
    booking = Booking.objects.get()
    client.post(f"/api/bookings/{booking.id}/cancel")
    assert client.get("/api/bookings/me").json()[0]["can_cancel"] is False
