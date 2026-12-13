from rest_framework.response import Response
from rest_framework.views import APIView

from . import services
from .models import Booking
from .serializers import BookingSerializer


class MyBookingsView(APIView):
    """GET /api/bookings/me - the logged-in user's bookings, newest first."""

    def get(self, request):
        qs = Booking.objects.filter(user=request.user).select_related("event")
        return Response(BookingSerializer(qs, many=True).data)


class CancelBookingView(APIView):
    """POST /api/bookings/<id>/cancel"""

    def post(self, request, pk):
        booking = services.cancel_booking(user=request.user, booking_id=pk)
        return Response(BookingSerializer(booking).data)
