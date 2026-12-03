import json

from channels.generic.websocket import AsyncJsonWebsocketConsumer

from . import events

MAX_TEXT = 500
UNAUTHORIZED = events.CLOSE_UNAUTHORIZED


class EchoConsumer(AsyncJsonWebsocketConsumer):
    """Day-4 smoke test: every authenticated socket joins one room and sees
    everyone's messages. Replaced by the per-stream chat consumer later, but
    the auth + group plumbing carries over unchanged."""

    group = "echo"

    async def connect(self):
        user = self.scope["user"]
        if not user.is_authenticated:
            await self.close(code=UNAUTHORIZED)
            return
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()
        await self.send_json({"type": events.READY, "user": {"id": user.id, "name": user.username}})

    async def disconnect(self, code):
        await self.channel_layer.group_discard(self.group, self.channel_name)

    async def receive_json(self, content, **kwargs):
        text = content.get("text") if isinstance(content, dict) else None
        if not isinstance(text, str) or not text.strip():
            return
        user = self.scope["user"]
        await self.channel_layer.group_send(
            self.group,
            {
                "type": "chat.message",  # channel-layer handler name (chat_message)
                "user": {"id": user.id, "name": user.username},
                "text": text.strip()[:MAX_TEXT],
            },
        )

    async def decode_json(self, text_data):
        try:
            return json.loads(text_data)
        except ValueError:
            return None

    async def chat_message(self, event):
        await self.send_json(
            {"type": events.CHAT_MESSAGE, "user": event["user"], "text": event["text"]}
        )
