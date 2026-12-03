from django.urls import path

from . import views

urlpatterns = [
    path("", views.create_stream),
    path("live/", views.live_streams),
    path("<int:pk>/", views.stream_detail),
    path("<int:pk>/start/", views.start_stream),
    path("<int:pk>/end/", views.end_stream),
    path("<int:pk>/join/", views.join_stream),
]
