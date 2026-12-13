"""Create a demo admin, a demo user and a few events: `python manage.py seed_demo`."""
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from events.models import Event

DEMO = [
    ("ROCK-001", "Neon Harbour Live", "Harbour Arena", "concert", 12, "65.00", 120),
    ("CONF-001", "DevSummit 2027", "Grand Hall", "conference", 30, "199.00", 300),
    ("SPRT-001", "City Derby", "Riverside Stadium", "sports", 7, "40.00", 500),
    ("THTR-001", "The Glass Menagerie", "Old Vic Studio", "theatre", 20, "55.00", 80),
    ("JAZZ-001", "Late Night Jazz", "Blue Room", "concert", 3, "25.00", 40),
]


class Command(BaseCommand):
    help = "Seed demo accounts and events (development only)."

    def handle(self, *args, **options):
        User = get_user_model()
        if not User.objects.filter(username="admin").exists():
            User.objects.create_superuser("admin", "admin@example.com", "admin12345")
        if not User.objects.filter(username="demo").exists():
            User.objects.create_user("demo", "demo@example.com", "demo12345")
        for code, name, venue, category, days, price, seats in DEMO:
            Event.objects.get_or_create(code=code, defaults=dict(
                name=name, venue=venue, category=category, ticket_price=price,
                seats_available=seats, starts_at=timezone.now() + timedelta(days=days),
            ))
        self.stdout.write(self.style.SUCCESS("Seeded. Admin: admin/admin12345, user: demo/demo12345"))
