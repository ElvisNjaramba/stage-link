from channels.db import database_sync_to_async
from channels.testing import WebsocketCommunicator
from django.contrib.auth.models import User
from django.test import TransactionTestCase
from rest_framework_simplejwt.tokens import AccessToken

from stagelink.asgi import application


def connect(token=None):
    qs = f"?token={token}" if token else ""
    comm = WebsocketCommunicator(
        application, f"/ws/echo/{qs}", headers=[(b"origin", b"http://localhost")]
    )
    return comm


class EchoSocketTests(TransactionTestCase):
    async def make_user(self, name):
        return await database_sync_to_async(User.objects.create_user)(
            name, f"{name}@x.com", "pass12345"
        )

    async def test_rejects_without_token(self):
        ok, code = await connect().connect()
        self.assertFalse(ok)
        self.assertEqual(code, 4401)

    async def test_rejects_garbage_token(self):
        ok, _ = await connect("not-a-jwt").connect()
        self.assertFalse(ok)

    async def test_two_clients_chat(self):
        a = await self.make_user("alice")
        b = await self.make_user("bob")
        ca = connect(str(AccessToken.for_user(a)))
        cb = connect(str(AccessToken.for_user(b)))
        self.assertTrue((await ca.connect())[0])
        self.assertTrue((await cb.connect())[0])
        self.assertEqual((await ca.receive_json_from())["type"], "ready")
        self.assertEqual((await cb.receive_json_from())["type"], "ready")

        await ca.send_json_to({"text": "hello from alice"})
        msg = await cb.receive_json_from()
        self.assertEqual(msg["text"], "hello from alice")
        self.assertEqual(msg["user"]["name"], "alice")
        # sender sees its own message too
        self.assertEqual((await ca.receive_json_from())["text"], "hello from alice")
        await ca.disconnect()
        await cb.disconnect()

    async def test_oversize_and_blank_messages(self):
        a = await self.make_user("carol")
        ca = connect(str(AccessToken.for_user(a)))
        await ca.connect()
        await ca.receive_json_from()
        await ca.send_json_to({"text": "   "})
        self.assertTrue(await ca.receive_nothing())
        await ca.send_json_to({"text": "x" * 5000})
        self.assertEqual(len((await ca.receive_json_from())["text"]), 500)
        await ca.disconnect()
