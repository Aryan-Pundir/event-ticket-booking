"""Direct tests of the service layer (no HTTP)."""
import pytest
from rest_framework.exceptions import ValidationError

from bookings import services
from bookings.models import Booking
pytestmark = pytest.mark.django_db


def test_book_tickets_returns_booking(user, event):
    booking = services.book_tickets(user=user, event_id=event.pk, tickets=4)
    assert booking.tickets == 4 and str(booking.total_price) == "200.00"


def test_book_tickets_accepts_string_object_id(user, event):
    assert services.book_tickets(user=user, event_id=str(event.pk), tickets=1).tickets == 1


def test_failed_booking_never_changes_seats(user, event):
    with pytest.raises(ValidationError):
        services.book_tickets(user=user, event_id=event.pk, tickets=99)
    event.refresh_from_db()
    assert event.seats_available == 10

def test_seats_are_restored_if_the_booking_record_cannot_be_saved(user, event, monkeypatch):
    def boom(*args, **kwargs):
        raise RuntimeError("database unavailable")

    monkeypatch.setattr(Booking.objects, "create", boom)
    with pytest.raises(RuntimeError):
        services.book_tickets(user=user, event_id=event.pk, tickets=3)
    event.refresh_from_db()
    assert event.seats_available == 10  # the safety net returned the seats
