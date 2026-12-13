"""Event domain model."""
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone


class Event(models.Model):
    class Category(models.TextChoices):
        CONCERT = "concert", "Concert"
        CONFERENCE = "conference", "Conference"
        SPORTS = "sports", "Sports"
        THEATRE = "theatre", "Theatre"

    # Business rule: no two events share a code (enforced by a unique index in MongoDB).
    code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=200)
    venue = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=Category.choices)
    starts_at = models.DateTimeField()
    ticket_price = models.DecimalField(
        max_digits=10, decimal_places=2, validators=[MinValueValidator(0)]
    )
    seats_available = models.PositiveIntegerField()

    class Meta:
        ordering = ["starts_at"]

    @property
    def has_started(self) -> bool:
        return self.starts_at <= timezone.now()

    def __str__(self) -> str:
        return f"{self.code} - {self.name}"
