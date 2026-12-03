"""Thin wrapper around LiveKit access tokens.

Permissions live in the signed token, so this is the one place that decides
who may publish. Chat goes over our own WebSocket, so viewers get no data
publish rights either."""

from datetime import timedelta

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
from livekit import api


def _credentials():
    url = getattr(settings, "LIVEKIT_URL", "")
    key = getattr(settings, "LIVEKIT_API_KEY", "")
    secret = getattr(settings, "LIVEKIT_API_SECRET", "")
    if not (url and key and secret):
        raise ImproperlyConfigured("LiveKit is not configured")
    return url, key, secret


def _token(user, room, grants):
    url, key, secret = _credentials()
    ttl = int(getattr(settings, "LIVEKIT_TOKEN_TTL_SECONDS", 600))
    jwt = (
        api.AccessToken(key, secret)
        .with_identity(f"user-{user.id}")
        .with_name(user.username)
        .with_grants(grants)
        .with_ttl(timedelta(seconds=ttl))
        .to_jwt()
    )
    return {"url": url, "token": jwt, "expires_in": ttl}


def publisher_token(user, room):
    """Host: may publish camera/mic and subscribe."""
    return _token(
        user,
        room,
        api.VideoGrants(
            room_join=True,
            room=room,
            can_publish=True,
            can_subscribe=True,
            can_publish_data=True,
        ),
    )


def viewer_token(user, room):
    """Viewer: watch only. No publishing, no data messages."""
    return _token(
        user,
        room,
        api.VideoGrants(
            room_join=True,
            room=room,
            can_publish=False,
            can_subscribe=True,
            can_publish_data=False,
        ),
    )
