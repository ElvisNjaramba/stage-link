import logging

from django.core.exceptions import ImproperlyConfigured
from django.db import transaction
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from authentication.serializers import ErrorSerializer

from . import livekit
from .models import Stream
from .serializers import (
    CreateStreamSerializer,
    JoinStreamResponseSerializer,
    StartStreamResponseSerializer,
    StreamSerializer,
)

logger = logging.getLogger(__name__)

NOT_CONFIGURED = {"error": "Live streaming is not configured on this server"}


def _can_go_live(user):
    profile = getattr(user, "profile", None)
    creator = getattr(profile, "creatorprofile", None)
    return bool(profile and profile.role == "creator" and creator and creator.can_go_live)


def _error(message, status):
    return Response({"error": message}, status=status)


@extend_schema(
    request=CreateStreamSerializer,
    responses={201: StreamSerializer, 400: ErrorSerializer, 403: ErrorSerializer},
    tags=["streams"],
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_stream(request):
    if not _can_go_live(request.user):
        return _error("Only activated creators can create a live", 403)

    serializer = CreateStreamSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({"error": "Invalid data", "fields": serializer.errors}, status=400)

    stream = Stream.objects.create(creator=request.user, **serializer.validated_data)
    return Response(StreamSerializer(stream).data, status=201)


@extend_schema(responses=StreamSerializer(many=True), auth=[], tags=["streams"])
@api_view(["GET"])
@permission_classes([AllowAny])
def live_streams(request):
    streams = (
        Stream.objects.filter(status=Stream.Status.LIVE)
        .select_related("creator__profile")
        .order_by("-started_at")[:50]
    )
    return Response(StreamSerializer(streams, many=True).data)


@extend_schema(
    responses={200: StreamSerializer, 404: ErrorSerializer}, auth=[], tags=["streams"]
)
@api_view(["GET"])
@permission_classes([AllowAny])
def stream_detail(request, pk):
    stream = Stream.objects.select_related("creator__profile").filter(pk=pk).first()
    if stream is None:
        return _error("Not found", 404)
    return Response(StreamSerializer(stream).data)


@extend_schema(
    request=None,
    responses={
        200: StartStreamResponseSerializer,
        403: ErrorSerializer,
        404: ErrorSerializer,
        409: ErrorSerializer,
        503: ErrorSerializer,
    },
    description=(
        "Marks the stream live and returns a publisher token. Safe to call again "
        "while live: the host gets a fresh token to reconnect."
    ),
    tags=["streams"],
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def start_stream(request, pk):
    with transaction.atomic():
        stream = Stream.objects.select_for_update().filter(pk=pk).first()
        if stream is None:
            return _error("Not found", 404)
        if stream.creator_id != request.user.id:
            return _error("Only the host can start this live", 403)
        if not _can_go_live(request.user):
            return _error("Creator is not activated", 403)
        if stream.status == Stream.Status.ENDED:
            return _error("This live has ended", 409)

        if stream.status == Stream.Status.SCHEDULED:
            already_live = (
                Stream.objects.filter(creator=request.user, status=Stream.Status.LIVE)
                .exclude(pk=stream.pk)
                .exists()
            )
            if already_live:
                return _error("You already have a live running", 409)

        try:
            credentials = livekit.publisher_token(request.user, stream.livekit_room)
        except ImproperlyConfigured:
            logger.error("LiveKit credentials missing")
            return Response(NOT_CONFIGURED, status=503)

        if stream.status == Stream.Status.SCHEDULED:
            stream.status = Stream.Status.LIVE
            stream.started_at = timezone.now()
            stream.save(update_fields=["status", "started_at"])

    return Response({"stream": StreamSerializer(stream).data, "livekit": credentials})


@extend_schema(
    request=None,
    responses={200: StreamSerializer, 403: ErrorSerializer, 404: ErrorSerializer},
    description="Idempotent: ending an ended live returns it unchanged.",
    tags=["streams"],
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def end_stream(request, pk):
    with transaction.atomic():
        stream = Stream.objects.select_for_update().filter(pk=pk).first()
        if stream is None:
            return _error("Not found", 404)
        if stream.creator_id != request.user.id:
            return _error("Only the host can end this live", 403)
        if stream.status != Stream.Status.ENDED:
            stream.status = Stream.Status.ENDED
            stream.ended_at = timezone.now()
            stream.save(update_fields=["status", "ended_at"])
    # TODO (replays phase): tell LiveKit to close the room and finalise recording.
    return Response(StreamSerializer(stream).data)


@extend_schema(
    responses={
        200: JoinStreamResponseSerializer,
        404: ErrorSerializer,
        409: ErrorSerializer,
        503: ErrorSerializer,
    },
    description="Watch-only token for a live stream. Requires a signed-in user.",
    tags=["streams"],
)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def join_stream(request, pk):
    stream = Stream.objects.select_related("creator__profile").filter(pk=pk).first()
    if stream is None:
        return _error("Not found", 404)
    if stream.status != Stream.Status.LIVE:
        return _error("This stream is not live", 409)

    try:
        credentials = livekit.viewer_token(request.user, stream.livekit_room)
    except ImproperlyConfigured:
        logger.error("LiveKit credentials missing")
        return Response(NOT_CONFIGURED, status=503)

    return Response(
        {
            "stream": StreamSerializer(stream).data,
            "livekit": credentials,
            "chat_ws_path": f"/ws/stream/{stream.id}/",
        }
    )
