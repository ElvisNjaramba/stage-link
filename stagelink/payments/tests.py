from unittest import mock

from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from authentication.models import CreatorProfile

from .models import PaymentTransaction

CHECKOUT_ID = "ws_CO_TEST_0001"


def make_creator(username="joy", phone="254712345678"):
    user = User.objects.create_user(username, f"{username}@x.com", "pass12345")
    profile = user.profile
    profile.role = "creator"
    profile.phone = phone
    profile.save()
    creator = CreatorProfile.objects.create(profile=profile)
    return user, creator


def callback_body(checkout_id=CHECKOUT_ID, code=0, amount=1000, receipt="QWE123ABC"):
    stk = {
        "MerchantRequestID": "m1",
        "CheckoutRequestID": checkout_id,
        "ResultCode": code,
        "ResultDesc": "ok" if code == 0 else "Request cancelled by user",
    }
    if code == 0:
        stk["CallbackMetadata"] = {
            "Item": [
                {"Name": "Amount", "Value": amount},
                {"Name": "MpesaReceiptNumber", "Value": receipt},
                {"Name": "PhoneNumber", "Value": 254712345678},
            ]
        }
    return {"Body": {"stkCallback": stk}}


class StkInitiateTests(APITestCase):
    def setUp(self):
        self.user, self.creator = make_creator()
        self.client.force_authenticate(self.user)

    @mock.patch("payments.views.stk_push")
    def test_creates_pending_transaction(self, push):
        push.return_value = {
            "ResponseCode": "0",
            "CheckoutRequestID": CHECKOUT_ID,
            "MerchantRequestID": "m1",
        }
        res = self.client.post("/api/payments/mpesa/")
        self.assertEqual(res.status_code, 200)
        txn = PaymentTransaction.objects.get()
        self.assertEqual(txn.status, "pending")
        self.assertEqual(txn.checkout_request_id, CHECKOUT_ID)
        self.assertEqual(res.data["transaction_id"], txn.id)

    @mock.patch("payments.views.stk_push")
    def test_rejected_push_creates_nothing(self, push):
        push.return_value = {"ResponseCode": "1"}
        res = self.client.post("/api/payments/mpesa/")
        self.assertEqual(res.status_code, 502)
        self.assertEqual(PaymentTransaction.objects.count(), 0)

    def test_non_creator_forbidden(self):
        other = User.objects.create_user("fan", "f@x.com", "pass12345")
        self.client.force_authenticate(other)
        self.assertEqual(self.client.post("/api/payments/mpesa/").status_code, 403)


class CallbackTests(APITestCase):
    def setUp(self):
        self.user, self.creator = make_creator()
        self.txn = PaymentTransaction.objects.create(
            user=self.user,
            purpose=PaymentTransaction.Purpose.CREATOR_ACTIVATION,
            amount=1000,
            phone="254712345678",
            checkout_request_id=CHECKOUT_ID,
        )

    def post(self, body):
        return self.client.post("/api/payments/callback/", body, format="json")

    def activated(self):
        self.creator.refresh_from_db()
        return self.creator.can_go_live

    def test_valid_callback_activates_once(self):
        self.assertEqual(self.post(callback_body()).status_code, 200)
        self.txn.refresh_from_db()
        self.assertEqual(self.txn.status, "success")
        self.assertEqual(self.txn.mpesa_receipt, "QWE123ABC")
        self.assertTrue(self.activated())

    def test_fake_callback_for_unknown_id_does_nothing(self):
        # The original exploit: forge a success naming a user.
        body = callback_body(checkout_id="forged")
        body["Body"]["stkCallback"]["CallbackMetadata"]["Item"].append(
            {"Name": "AccountReference", "Value": str(self.user.id)}
        )
        self.post(body)
        self.assertFalse(self.activated())
        self.txn.refresh_from_db()
        self.assertEqual(self.txn.status, "pending")

    def test_amount_mismatch_rejected(self):
        self.post(callback_body(amount=1))
        self.txn.refresh_from_db()
        self.assertEqual(self.txn.status, "failed")
        self.assertEqual(self.txn.result_desc, "amount_mismatch")
        self.assertFalse(self.activated())

    def test_missing_receipt_rejected(self):
        body = callback_body()
        items = body["Body"]["stkCallback"]["CallbackMetadata"]["Item"]
        body["Body"]["stkCallback"]["CallbackMetadata"]["Item"] = [
            i for i in items if i["Name"] != "MpesaReceiptNumber"
        ]
        self.post(body)
        self.assertFalse(self.activated())

    def test_user_cancelled_marks_failed(self):
        self.post(callback_body(code=1032))
        self.txn.refresh_from_db()
        self.assertEqual(self.txn.status, "failed")
        self.assertFalse(self.activated())

    def test_replay_is_idempotent(self):
        self.post(callback_body())
        self.creator.can_go_live = False
        self.creator.save()
        self.post(callback_body())  # replay must not re-grant
        self.assertFalse(self.activated())
        self.assertEqual(PaymentTransaction.objects.filter(status="success").count(), 1)

    def test_garbage_body_is_acked_and_ignored(self):
        self.assertEqual(self.post({"nope": 1}).status_code, 200)
        self.assertEqual(self.post([]).status_code, 200)
        self.assertFalse(self.activated())

    @mock.patch("payments.views.stk_query", return_value={"ResultCode": "1032"})
    def test_daraja_verification_blocks_when_enabled(self, _q):
        with self.settings(MPESA_VERIFY_CALLBACK=True):
            self.post(callback_body())
        self.txn.refresh_from_db()
        self.assertEqual(self.txn.status, "failed")
        self.assertFalse(self.activated())


class StatusTests(APITestCase):
    def test_only_owner_can_read(self):
        owner, _ = make_creator("owner")
        intruder, _ = make_creator("intruder", "254700000001")
        txn = PaymentTransaction.objects.create(
            user=owner, purpose="creator_activation", amount=1000, phone="254712345678"
        )
        self.client.force_authenticate(intruder)
        self.assertEqual(self.client.get(f"/api/payments/{txn.id}/status/").status_code, 404)
        self.client.force_authenticate(owner)
        res = self.client.get(f"/api/payments/{txn.id}/status/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["status"], "pending")
