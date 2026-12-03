from io import StringIO

from django.core.management import call_command
from django.test import TestCase


class OpenApiSchemaTests(TestCase):
    def test_schema_generates_without_warnings(self):
        out, err = StringIO(), StringIO()
        call_command("spectacular", "--validate", "--fail-on-warn", stdout=out, stderr=err)
        self.assertIn("/api/payments/{id}/status/", out.getvalue())

    def test_committed_schema_is_current(self):
        """docs/openapi.yaml is the contract; regenerate it when views change:
        python manage.py spectacular --file ../docs/openapi.yaml"""
        from pathlib import Path

        from django.conf import settings

        path = Path(settings.BASE_DIR).parent / "docs" / "openapi.yaml"
        if not path.exists():
            self.skipTest(f"{path} not available (e.g. docs/ is not mounted in this container)")
        committed = path.read_text()
        out = StringIO()
        call_command("spectacular", stdout=out)
        self.assertEqual(committed.strip(), out.getvalue().strip())


from django.contrib.auth.models import User  # noqa: E402
from rest_framework.test import APITestCase  # noqa: E402

from .models import CreatorProfile  # noqa: E402

GOOD = {
    "username": "joyce",
    "email": "joyce@example.com",
    "password": "S7ronger-pass!",
    "role": "creator",
    "phone": "254712345678",
}


class RegisterTests(APITestCase):
    def post(self, **overrides):
        data = {**GOOD, **overrides}
        data = {k: v for k, v in data.items() if v is not None}
        return self.client.post("/api/auth/register/", data, format="json")

    def test_success_creates_creator_and_tokens(self):
        res = self.post()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["role"], "creator")
        self.assertIn("access", res.data["tokens"])
        user = User.objects.get(username="joyce")
        self.assertTrue(CreatorProfile.objects.filter(profile=user.profile).exists())
        self.assertEqual(user.profile.phone, GOOD["phone"])

    def test_missing_fields_is_400_not_500(self):
        res = self.client.post("/api/auth/register/", {}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("error", res.data)

    def test_duplicate_username_and_email(self):
        self.post()
        self.assertEqual(self.post(email="other@example.com").status_code, 400)
        self.assertEqual(self.post(username="other").status_code, 400)
        self.assertEqual(self.post(username="other", email="JOYCE@example.com").status_code, 400)

    def test_weak_password_rejected(self):
        res = self.post(password="12345678")
        self.assertEqual(res.status_code, 400)
        self.assertIn("password", res.data["fields"])

    def test_bad_phone_and_role_rejected(self):
        self.assertEqual(self.post(phone="0712345678").status_code, 400)
        self.assertEqual(self.post(role="admin").status_code, 400)

    def test_phone_optional_for_fans(self):
        res = self.post(role="user", phone=None)
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["role"], "user")


class MeTests(APITestCase):
    def test_requires_auth(self):
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)

    def test_reports_activation_state(self):
        res = self.client.post("/api/auth/register/", GOOD, format="json")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['tokens']['access']}")
        me = self.client.get("/api/auth/me/").data
        self.assertEqual((me["role"], me["can_go_live"]), ("creator", False))
        CreatorProfile.objects.update(can_go_live=True)
        self.assertTrue(self.client.get("/api/auth/me/").data["can_go_live"])

    def test_fan_cannot_go_live(self):
        res = self.client.post(
            "/api/auth/register/", {**GOOD, "username": "fan", "email": "f@x.com", "role": "user"}, format="json"
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['tokens']['access']}")
        self.assertFalse(self.client.get("/api/auth/me/").data["can_go_live"])
