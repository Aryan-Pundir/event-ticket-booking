"""Business rules for seats and bookings.

MongoDB note: multi-document transactions need a replica set, so this module does not rely
on them. Instead every seat change is a *single-document atomic update* with a guard
condition (e.g. "only if seats_available >= tickets"). That makes overselling impossible
even with concurrent requests, on a standalone MongoDB as well.
"""
from django.core.exceptions import ObjectDoesNotExist, ValidationError as DjangoValidationError
from django.db.models import F
from django.utils import timezone
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError

from events.models import Event

from .models import Booking


def _whole_number(value, field: str) -> int:
    """Accept only real integers >= 1 (rejects 0, negatives, floats, strings, None, booleans)."""
    if isinstance(value, bool) or not isinstance(value, int) or value < 1:
        raise ValidationError({field: f"{field.capitalize()} must be a whole number of at least 1."})
    return value


def _get_or_404(model, pk, label: str):
    try:
        return model.objects.get(pk=pk)
    except (ObjectDoesNotExist, DjangoValidationError, ValueError, TypeError):
        raise NotFound(f"{label} not found.")


def book_tickets(*, user, event_id, tickets) -> Booking:
    tickets = _whole_number(tickets, "tickets")
    event = _get_or_404(Event, event_id, "Event")

    if event.has_started:
        raise ValidationError("This event has already started and cannot be booked.")

    # Atomic guarded decrement: succeeds only if enough seats are left right now.
    claimed = Event.objects.filter(
        pk=event.pk, seats_available__gte=tickets, starts_at__gt=timezone.now()
    ).update(seats_available=F("seats_available") - tickets)

    if not claimed:
        event = _get_or_404(Event, event.pk, "Event")  # re-read to give an accurate message
        if event.has_started:
            raise ValidationError("This event has already started and cannot be booked.")
        raise ValidationError({"tickets": f"Only {event.seats_available} seat(s) available."})

    try:
        return Booking.objects.create(
            user=user, event=event, tickets=tickets, total_price=event.ticket_price * tickets
        )
    except Exception:
        # Compensate so seats are never lost if the booking record could not be saved.
        Event.objects.filter(pk=event.pk).update(seats_available=F("seats_available") + tickets)
        raise


def cancel_booking(*, user, booking_id) -> Booking:
    booking = _get_booking(booking_id)

    if booking.user_id != user.pk:
        raise PermissionDenied("You can only cancel your own bookings.")
    if booking.status == Booking.Status.CANCELLED:
        raise ValidationError("This booking is already cancelled.")
    if booking.event.has_started:
        raise ValidationError("A booking cannot be cancelled after the event has started.")

    # Atomic status flip: only one concurrent request can win, so seats return exactly once.
    flipped = Booking.objects.filter(pk=booking.pk, status=Booking.Status.CONFIRMED).update(
        status=Booking.Status.CANCELLED
    )
    if not flipped:
        raise ValidationError("This booking is already cancelled.")
    Event.objects.filter(pk=booking.event_id).update(seats_available=F("seats_available") + booking.tickets)
    booking.refresh_from_db()
    return booking


def _get_booking(booking_id) -> Booking:
    try:
        return Booking.objects.select_related("event").get(pk=booking_id)
    except (ObjectDoesNotExist, DjangoValidationError, ValueError, TypeError):
        raise NotFound("Booking not found.")


def add_seats(*, event_id, seats) -> Event:
    seats = _whole_number(seats, "seats")
    event = _get_or_404(Event, event_id, "Event")
    Event.objects.filter(pk=event.pk).update(seats_available=F("seats_available") + seats)
    event.refresh_from_db()
    return event
