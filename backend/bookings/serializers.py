from rest_framework import serializers

from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    event = serializers.CharField(source="event_id", read_only=True)
    event_name = serializers.CharField(source="event.name", read_only=True)
    event_code = serializers.CharField(source="event.code", read_only=True)
    event_venue = serializers.CharField(source="event.venue", read_only=True)
    event_starts_at = serializers.DateTimeField(source="event.starts_at", read_only=True)
    can_cancel = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            "id", "event", "event_name", "event_code", "event_venue", "event_starts_at",
            "tickets", "total_price", "booked_at", "status", "can_cancel",
        ]

    def get_can_cancel(self, booking) -> bool:
        return booking.status == Booking.Status.CONFIRMED and not booking.event.has_started
