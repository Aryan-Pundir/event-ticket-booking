"""HTTP layer for events. Business rules for seats/bookings live in bookings.services."""
from django.db.models import ProtectedError
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response

from bookings import services
from bookings.serializers import BookingSerializer

from .models import Event
from .selectors import search_events, upcoming_events
from .serializers import EventSearchSerializer, EventSerializer

ADMIN_ACTIONS = {"create", "update", "partial_update", "destroy", "add_seats"}


class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer

    def get_permissions(self):
        return [IsAdminUser()] if self.action in ADMIN_ACTIONS else [IsAuthenticated()]

    def get_queryset(self):
        # The list shows upcoming events only; detail/update/delete see everything.
        return upcoming_events() if self.action == "list" else Event.objects.all()

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError:
            raise ValidationError("This event has bookings and cannot be deleted.")

    @action(detail=False, methods=["get"])
    def search(self, request):
        params = EventSearchSerializer(data=request.query_params)
        params.is_valid(raise_exception=True)
        return Response(self.get_serializer(search_events(params.validated_data), many=True).data)

    @action(detail=True, methods=["post"])
    def book(self, request, pk=None):
        booking = services.book_tickets(
            user=request.user, event_id=pk, tickets=request.data.get("tickets")
        )
        return Response(BookingSerializer(booking).data, status=201)

    @action(detail=True, methods=["post"], url_path="add-seats")
    def add_seats(self, request, pk=None):
        event = services.add_seats(event_id=pk, seats=request.data.get("seats"))
        return Response(EventSerializer(event).data)
