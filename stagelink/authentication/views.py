# authentication/views.py
from django.contrib.auth.models import User
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import CreatorProfile, Profile
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from rest_framework.permissions import AllowAny
from rest_framework.decorators import api_view, permission_classes

from rest_framework_simplejwt.tokens import RefreshToken

def get_tokens(user):
    refresh = RefreshToken.for_user(user)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    data = request.data

    if User.objects.filter(username=data['username']).exists():
        return Response({"error": "Username already exists"}, status=400)

    user = User.objects.create_user(
        username=data['username'],
        email=data['email'],
        password=data['password']
    )

    # Update profile created by signal
    profile = user.profile
    profile.role = data.get('role', 'user')
    profile.phone = data.get('phone')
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

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    user = request.user

    profile, created = Profile.objects.get_or_create(user=user)

    return Response({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": profile.role,
    })