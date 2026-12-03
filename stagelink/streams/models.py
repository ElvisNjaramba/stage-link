import uuid

from django.conf import settings
from django.db import models


def new_room_name():
    return f"stream-{uuid.uuid4().hex}"


class Stream(models.Model):
    class Status(models.TextChoices):
        SCHEDULED = "scheduled", "Scheduled"
        LIVE = "live", "Live"
        ENDED = "ended", "Ended"

    creator = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="streams"
    )
    title = models.CharField(max_length=120)
    category = models.CharField(max_length=50, blank=True)
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.SCHEDULED, db_index=True
    )
    # Unguessable LiveKit room name. Never exposed in list/detail responses;
    # it only appears inside the tokens we sign.
    livekit_room = models.CharField(max_length=64, unique=True, default=new_room_name, editable=False)
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} [{self.status}]"
