"""Serializers for events and for the search query string."""
from rest_framework import serializers

from .models import Event


class EventSerializer(serializers.ModelSerializer):
    # MongoDB primary keys are ObjectIds, so expose them as plain strings.
    id = serializers.CharField(read_only=True)
    has_started = serializers.BooleanField(read_only=True)

    class Meta:
        model = Event
        fields = [
            "id", "code", "name", "venue", "category", "starts_at",
            "ticket_price", "seats_available", "has_started",
        ]
        # `code` gets a UniqueValidator automatically (unique=True) -> a clear 400 error
        # on both create and update.


class EventSearchSerializer(serializers.Serializer):
    """Validates the query string of GET /api/events/search."""

    name = serializers.CharField(required=False)
    venue = serializers.CharField(required=False)
    category = serializers.ChoiceField(choices=Event.Category.choices, required=False)
    date_from = serializers.DateField(required=False)
    date_to = serializers.DateField(required=False)
    min_price = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    max_price = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)

    def validate(self, attrs):
        if attrs.get("date_from") and attrs.get("date_to") and attrs["date_from"] > attrs["date_to"]:
            raise serializers.ValidationError({"date_from": "date_from must not be after date_to."})
        if attrs.get("min_price") is not None and attrs.get("max_price") is not None \
                and attrs["min_price"] > attrs["max_price"]:
            raise serializers.ValidationError({"min_price": "min_price must not exceed max_price."})
        return attrs
