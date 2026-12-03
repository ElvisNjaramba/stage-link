from drf_spectacular.utils import extend_schema
from .serializers import (
    ErrorSerializer,
    MeSerializer,
    RegisterRequestSerializer,
    RegisterResponseSerializer,
)
# authentication/views.py
from django.contrib.auth.models import User
from django.db import transaction
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import CreatorProfile, Profile
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from rest_framework.permissions import AllowAny
from rest_framework.decorators import api_view, permission_classes

from rest_framework_simplejwt.tokens import RefreshToken

def _first_error(errors):
    """Flatten DRF errors to one readable string for the simple UIs."""
    for field, messages in errors.items():
        message = messages[0] if isinstance(messages, (list, tuple)) else messages
        return str(message) if field == 'non_field_errors' else f"{field}: {message}"
    return "Invalid data"


def get_tokens(user):
    refresh = RefreshToken.for_user(user)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


@extend_schema(
    request=RegisterRequestSerializer,
    responses={201: RegisterResponseSerializer, 400: ErrorSerializer},
    auth=[],
    tags=['auth'],
)
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterRequestSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({"error": _first_error(serializer.errors), "fields": serializer.errors}, status=400)
    data = serializer.validated_data

    with transaction.atomic():
        user = User.objects.create_user(
            username=data['username'],
            email=data['email'],
            password=data['password'],
        )

        # Update profile created by signal
        profile = user.profile
        profile.role = data.get('role', 'user')
        profile.phone = data.get('phone') or None
        profile.save()

        # Create CreatorProfile only if role is creator
        if profile.role == 'creator':
            CreatorProfile.objects.get_or_create(profile=profile)

    tokens = get_tokens(user)

    return Response({
        "message": "User registered",
        "tokens": tokens,
        "role": profile.role
    }, status=201)


@extend_schema(responses=MeSerializer, tags=['auth'])
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    user = request.user

    profile, created = Profile.objects.get_or_create(user=user)

    creator = getattr(profile, 'creatorprofile', None)

    return Response({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": profile.role,
        "can_go_live": bool(creator and creator.can_go_live),
    })