from django.contrib import admin
from django.urls import path
from rest_framework.routers import SimpleRouter

from accounts.views import LoginView, RegisterView
from bookings.views import CancelBookingView, MyBookingsView
from events.views import EventViewSet

router = SimpleRouter(trailing_slash=False)
router.register("api/events", EventViewSet, basename="event")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/register", RegisterView.as_view()),
    path("api/auth/login", LoginView.as_view()),
    path("api/bookings/me", MyBookingsView.as_view()),
    path("api/bookings/<str:pk>/cancel", CancelBookingView.as_view()),
    *router.urls,
]
