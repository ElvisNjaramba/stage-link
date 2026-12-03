from django.contrib import admin

from .models import Stream


@admin.register(Stream)
class StreamAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "creator", "status", "started_at", "ended_at")
    list_filter = ("status",)
    search_fields = ("title", "creator__username")
    readonly_fields = ("livekit_room", "created_at")
