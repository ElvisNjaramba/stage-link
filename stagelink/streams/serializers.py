from rest_framework import serializers

from .models import Stream


class CreateStreamSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=120)
    category = serializers.CharField(max_length=50, required=False, allow_blank=True)

    def validate_title(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Title is required")
        return value


class StreamCreatorSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    stage_name = serializers.CharField(allow_blank=True, allow_null=True)


class StreamSerializer(serializers.ModelSerializer):
    creator = serializers.SerializerMethodField()

    class Meta:
        model = Stream
        fields = ["id", "title", "category", "status", "creator", "started_at", "ended_at", "created_at"]
        read_only_fields = fields

    def get_creator(self, obj) -> dict:
        creator_profile = getattr(
            getattr(obj.creator, "profile", None), "creatorprofile", None
        )
        return {
            "id": obj.creator_id,
            "username": obj.creator.username,
            "stage_name": getattr(creator_profile, "stage_name", None),
        }


class LiveKitCredentialsSerializer(serializers.Serializer):
    url = serializers.CharField(help_text="LiveKit server URL (wss://...)")
    token = serializers.CharField(help_text="Short-lived JWT; permissions are inside it")
    expires_in = serializers.IntegerField(help_text="Seconds until the token can no longer be used to join")


class StartStreamResponseSerializer(serializers.Serializer):
    stream = StreamSerializer()
    livekit = LiveKitCredentialsSerializer()


class JoinStreamResponseSerializer(serializers.Serializer):
    stream = StreamSerializer()
    livekit = LiveKitCredentialsSerializer()
    chat_ws_path = serializers.CharField(help_text="Append ?token=<access JWT>. Available from Day 9.")
