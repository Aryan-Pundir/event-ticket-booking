"""Read-side queries for events (kept out of the views)."""
from datetime import datetime, time, timedelta, timezone as dt_timezone

from django.utils import timezone

from .models import Event


def upcoming_events():
    """Events that have not started yet, soonest first."""
    return Event.objects.filter(starts_at__gt=timezone.now())


def search_events(filters: dict):
    """Filter upcoming events by name, venue, category, date range and price range."""
    qs = upcoming_events()
    if filters.get("name"):
        qs = qs.filter(name__icontains=filters["name"])
    if filters.get("venue"):
        qs = qs.filter(venue__icontains=filters["venue"])
    if filters.get("category"):
        qs = qs.filter(category=filters["category"])
    if filters.get("date_from"):
        start = datetime.combine(filters["date_from"], time.min, tzinfo=dt_timezone.utc)
        qs = qs.filter(starts_at__gte=start)
    if filters.get("date_to"):  # inclusive of the whole end day
        end = datetime.combine(filters["date_to"], time.min, tzinfo=dt_timezone.utc) + timedelta(days=1)
        qs = qs.filter(starts_at__lt=end)
    if filters.get("min_price") is not None:
        qs = qs.filter(ticket_price__gte=filters["min_price"])
    if filters.get("max_price") is not None:
        qs = qs.filter(ticket_price__lte=filters["max_price"])
    return qs
