import jwt
from django.contrib.auth.models import User
from django.test import override_settings
from rest_framework.test import APITestCase

from authentication.models import CreatorProfile

from .models import Stream

SECRET = "x" * 40
LK = dict(
    LIVEKIT_URL="wss://test.livekit.cloud",
    LIVEKIT_API_KEY="APItestkey",
    LIVEKIT_API_SECRET=SECRET,
    LIVEKIT_TOKEN_TTL_SECONDS=600,
)


def make_user(name, role="user", activated=False):
    user = User.objects.create_user(name, f"{name}@x.com", "pass12345")
    user.profile.role = role
    user.profile.save()
    if role == "creator":
        CreatorProfile.objects.create(profile=user.profile, can_go_live=activated)
    return user


def decode(token):
    return jwt.decode(token, SECRET, algorithms=["HS256"], options={"verify_aud": False})


@override_settings(**LK)
class StreamTokenTests(APITestCase):
    def setUp(self):
        self.host = make_user("host", "creator", activated=True)
        self.fan = make_user("fan")

    def as_user(self, user):
        self.client.force_authenticate(user)

    def create(self, title="Friday set"):
        self.as_user(self.host)
        return self.client.post("/api/streams/", {"title": title}, format="json")

    def go_live(self):
        stream_id = self.create().data["id"]
        res = self.client.post(f"/api/streams/{stream_id}/start/")
        return stream_id, res

    # --- create
    def test_fan_and_unactivated_creator_cannot_create(self):
        self.as_user(self.fan)
        self.assertEqual(self.client.post("/api/streams/", {"title": "x"}).status_code, 403)
        self.as_user(make_user("newbie", "creator", activated=False))
        self.assertEqual(self.client.post("/api/streams/", {"title": "x"}).status_code, 403)

    def test_anonymous_cannot_create(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.client.post("/api/streams/", {"title": "x"}).status_code, 401)

    def test_create_validates_title_and_hides_room_name(self):
        self.as_user(self.host)
        self.assertEqual(self.client.post("/api/streams/", {"title": "  "}, format="json").status_code, 400)
        res = self.create()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["status"], "scheduled")
        self.assertNotIn("livekit_room", res.data)
        self.assertEqual(res.data["creator"]["username"], "host")

    # --- start (publisher token)
    def test_host_start_returns_publisher_token(self):
        stream_id, res = self.go_live()
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["stream"]["status"], "live")
        claims = decode(res.data["livekit"]["token"])
        room = Stream.objects.get(pk=stream_id).livekit_room
        self.assertEqual(claims["video"]["room"], room)
        self.assertTrue(claims["video"]["canPublish"])
        self.assertEqual(claims["sub"], f"user-{self.host.id}")
        self.assertEqual(claims["iss"], "APItestkey")
        self.assertEqual(claims["exp"] - claims["nbf"], 600)
        self.assertEqual(res.data["livekit"]["url"], "wss://test.livekit.cloud")
        self.assertNotIn(SECRET, str(res.data))

    def test_start_again_reissues_token_without_resetting(self):
        stream_id, first = self.go_live()
        started_at = Stream.objects.get(pk=stream_id).started_at
        again = self.client.post(f"/api/streams/{stream_id}/start/")
        self.assertEqual(again.status_code, 200)
        self.assertEqual(Stream.objects.get(pk=stream_id).started_at, started_at)

    def test_only_host_can_start_or_end(self):
        stream_id = self.create().data["id"]
        self.as_user(self.fan)
        self.assertEqual(self.client.post(f"/api/streams/{stream_id}/start/").status_code, 403)
        self.assertEqual(self.client.post(f"/api/streams/{stream_id}/end/").status_code, 403)
        self.as_user(make_user("other", "creator", activated=True))
        self.assertEqual(self.client.post(f"/api/streams/{stream_id}/start/").status_code, 403)

    def test_one_live_at_a_time_per_creator(self):
        self.go_live()
        second = self.create("Second").data["id"]
        self.assertEqual(self.client.post(f"/api/streams/{second}/start/").status_code, 409)

    def test_cannot_restart_ended_stream(self):
        stream_id, _ = self.go_live()
        self.client.post(f"/api/streams/{stream_id}/end/")
        self.assertEqual(self.client.post(f"/api/streams/{stream_id}/start/").status_code, 409)

    def test_unknown_stream_is_404(self):
        self.as_user(self.host)
        self.assertEqual(self.client.post("/api/streams/9999/start/").status_code, 404)

    # --- join (viewer token)
    def test_join_requires_auth_and_live(self):
        stream_id = self.create().data["id"]
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(f"/api/streams/{stream_id}/join/").status_code, 401)
        self.as_user(self.fan)
        self.assertEqual(self.client.get(f"/api/streams/{stream_id}/join/").status_code, 409)

    def test_viewer_token_is_watch_only(self):
        stream_id, _ = self.go_live()
        self.as_user(self.fan)
        res = self.client.get(f"/api/streams/{stream_id}/join/")
        self.assertEqual(res.status_code, 200)
        video = decode(res.data["livekit"]["token"])["video"]
        self.assertFalse(video["canPublish"])
        self.assertFalse(video["canPublishData"])
        self.assertTrue(video["canSubscribe"])
        self.assertEqual(res.data["chat_ws_path"], f"/ws/stream/{stream_id}/")
        self.assertNotIn("livekit_room", res.data["stream"])

    def test_join_after_end_is_409(self):
        stream_id, _ = self.go_live()
        self.client.post(f"/api/streams/{stream_id}/end/")
        self.as_user(self.fan)
        self.assertEqual(self.client.get(f"/api/streams/{stream_id}/join/").status_code, 409)

    # --- end + lists
    def test_end_is_idempotent(self):
        stream_id, _ = self.go_live()
        first = self.client.post(f"/api/streams/{stream_id}/end/")
        ended_at = first.data["ended_at"]
        again = self.client.post(f"/api/streams/{stream_id}/end/")
        self.assertEqual(again.status_code, 200)
        self.assertEqual(again.data["ended_at"], ended_at)
        self.assertEqual(again.data["status"], "ended")

    def test_live_list_is_public_and_only_live(self):
        live_id, _ = self.go_live()
        self.client.post("/api/streams/", {"title": "Not yet"}, format="json")
        self.client.force_authenticate(None)
        res = self.client.get("/api/streams/live/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual([s["id"] for s in res.data], [live_id])

    def test_detail_is_public(self):
        stream_id = self.create().data["id"]
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(f"/api/streams/{stream_id}/").status_code, 200)
        self.assertEqual(self.client.get("/api/streams/9999/").status_code, 404)


class NotConfiguredTests(APITestCase):
    @override_settings(LIVEKIT_URL="", LIVEKIT_API_KEY="", LIVEKIT_API_SECRET="")
    def test_returns_503_and_does_not_go_live(self):
        host = make_user("host", "creator", activated=True)
        self.client.force_authenticate(host)
        stream_id = self.client.post("/api/streams/", {"title": "x"}, format="json").data["id"]
        res = self.client.post(f"/api/streams/{stream_id}/start/")
        self.assertEqual(res.status_code, 503)
        self.assertEqual(Stream.objects.get(pk=stream_id).status, "scheduled")
