"""Serializers used to describe the auth endpoints in the OpenAPI schema.

The views read request.data directly today; these document the contract and
can be adopted for validation later without changing the wire format."""

from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers


class RegisterRequestSerializer(serializers.Serializer):
    username = serializers.CharField(min_length=3, max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    role = serializers.ChoiceField(choices=["user", "creator"], default="user", required=False)
    phone = serializers.CharField(
        required=False, allow_blank=True, allow_null=True, help_text="2547XXXXXXXX"
    )

    def validate_username(self, value):
        value = value.strip()
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Email already registered")
        return value

    def validate_phone(self, value):
        if value in (None, ""):
            return ""
        if not (value.isdigit() and value.startswith("254") and len(value) == 12):
            raise serializers.ValidationError("Phone must be in format 2547XXXXXXXX")
        return value

    def validate(self, attrs):
        probe = User(username=attrs.get("username", ""), email=attrs.get("email", ""))
        try:
            validate_password(attrs["password"], user=probe)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)})
        return attrs


class TokenPairSerializer(serializers.Serializer):
    refresh = serializers.CharField()
    access = serializers.CharField()


class RegisterResponseSerializer(serializers.Serializer):
    message = serializers.CharField()
    tokens = TokenPairSerializer()
    role = serializers.CharField()


class MeSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    email = serializers.EmailField()
    role = serializers.ChoiceField(choices=["user", "creator"])
    can_go_live = serializers.BooleanField(
        help_text="Creators only: true once the activation fee is paid"
    )


class ErrorSerializer(serializers.Serializer):
    error = serializers.CharField()
