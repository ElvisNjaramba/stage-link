from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
import logging

import requests
from django.conf import settings
from django.db import transaction
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from authentication.models import CreatorProfile

from authentication.serializers import ErrorSerializer

from .models import PaymentTransaction
from .mpesa import stk_push, stk_query
from .serializers import (
    DarajaAckSerializer,
    PaymentStatusSerializer,
    StkInitiatedSerializer,
)

logger = logging.getLogger(__name__)

# What Safaricom expects back from a callback, regardless of our outcome.
ACK = {"ResultCode": 0, "ResultDesc": "Accepted"}


@extend_schema(
    request=None,
    responses={200: StkInitiatedSerializer, 400: ErrorSerializer, 403: ErrorSerializer, 502: ErrorSerializer},
    tags=['payments'],
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def mpesa_payment(request):
    user = request.user
    profile = user.profile

    if profile.role != "creator":
        return Response({"error": "Not a creator"}, status=403)

    creator, _ = CreatorProfile.objects.get_or_create(profile=profile)
    if creator.can_go_live:
        return Response({"error": "Creator is already activated"}, status=400)

    phone = profile.phone
    if not phone or not phone.startswith("254") or not phone.isdigit() or len(phone) != 12:
        return Response(
            {"error": "Phone must be in format 2547XXXXXXXX"}, status=400
        )

    amount = settings.CREATOR_ACTIVATION_FEE_KES

    try:
        response = stk_push(
            phone,
            amount,
            f"StageLink-{user.id}",
            description="Creator Onboarding Fee",
        )
    except requests.RequestException:
        logger.exception("STK push failed for user %s", user.id)
        return Response({"error": "Could not reach M-Pesa, try again"}, status=502)

    if str(response.get("ResponseCode")) != "0" or not response.get("CheckoutRequestID"):
        logger.warning("STK push rejected for user %s: %s", user.id, response)
        return Response({"error": "M-Pesa rejected the request"}, status=502)

    txn = PaymentTransaction.objects.create(
        user=user,
        purpose=PaymentTransaction.Purpose.CREATOR_ACTIVATION,
        amount=amount,
        phone=phone,
        merchant_request_id=response.get("MerchantRequestID", ""),
        checkout_request_id=response["CheckoutRequestID"],
    )

    return Response({"status": "stk_sent", "transaction_id": txn.id})


@extend_schema(
    responses={200: PaymentStatusSerializer, 404: ErrorSerializer},
    tags=['payments'],
)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def payment_status(request, pk):
    """Polled by the clients while the STK prompt is pending."""
    try:
        txn = PaymentTransaction.objects.get(pk=pk, user=request.user)
    except PaymentTransaction.DoesNotExist:
        return Response({"error": "Not found"}, status=404)

    return Response(
        {
            "id": txn.id,
            "purpose": txn.purpose,
            "amount": txn.amount,
            "status": txn.status,
            "result_desc": txn.result_desc,
        }
    )


def _metadata(stk_callback):
    items = (stk_callback.get("CallbackMetadata") or {}).get("Item") or []
    return {i.get("Name"): i.get("Value") for i in items if isinstance(i, dict)}


def _confirmed_by_daraja(checkout_request_id):
    """Optional second opinion straight from Safaricom."""
    try:
        result = stk_query(checkout_request_id)
    except requests.RequestException:
        logger.exception("STK query failed for %s", checkout_request_id)
        return False
    return str(result.get("ResultCode")) == "0"


def _apply_success(txn):
    if txn.purpose == PaymentTransaction.Purpose.CREATOR_ACTIVATION:
        creator, _ = CreatorProfile.objects.get_or_create(profile=txn.user.profile)
        creator.onboarding_paid = True
        creator.can_go_live = True
        creator.save(update_fields=["onboarding_paid", "can_go_live"])


@extend_schema(
    request=OpenApiTypes.OBJECT,
    responses=DarajaAckSerializer,
    auth=[],
    tags=['payments'],
    description='Called by Safaricom only. Not for clients.',
)
@api_view(["POST"])
@permission_classes([AllowAny])
def mpesa_callback(request):
    """Safaricom posts here. The endpoint has to be public, so nothing in the
    body is trusted: we only act on a CheckoutRequestID that we issued, once,
    for the amount we asked for."""
    body = request.data if isinstance(request.data, dict) else {}
    stk = (body.get("Body") or {}).get("stkCallback") or {}
    checkout_id = stk.get("CheckoutRequestID")

    if not checkout_id:
        logger.warning("Callback without CheckoutRequestID")
        return Response(ACK)

    with transaction.atomic():
        txn = (
            PaymentTransaction.objects.select_for_update()
            .filter(checkout_request_id=checkout_id)
            .first()
        )
        if txn is None:
            logger.warning("Callback for unknown CheckoutRequestID %s", checkout_id)
            return Response(ACK)

        # Idempotency: a duplicate or replayed callback changes nothing.
        if txn.status != PaymentTransaction.Status.PENDING:
            return Response(ACK)

        result_code = stk.get("ResultCode")
        txn.raw_callback = body
        txn.result_code = result_code
        txn.result_desc = str(stk.get("ResultDesc", ""))[:255]

        if result_code != 0:
            txn.status = PaymentTransaction.Status.FAILED
            txn.save()
            return Response(ACK)

        values = _metadata(stk)
        receipt = values.get("MpesaReceiptNumber")
        paid = values.get("Amount")

        problem = None
        if not receipt:
            problem = "missing_receipt"
        elif paid is None or int(float(paid)) != txn.amount:
            problem = "amount_mismatch"
        elif PaymentTransaction.objects.filter(mpesa_receipt=receipt).exists():
            problem = "duplicate_receipt"
        elif settings.MPESA_VERIFY_CALLBACK and not _confirmed_by_daraja(checkout_id):
            problem = "daraja_query_not_confirmed"

        if problem:
            logger.error("Rejected callback %s: %s", checkout_id, problem)
            txn.status = PaymentTransaction.Status.FAILED
            txn.result_desc = problem
            txn.save()
            return Response(ACK)

        txn.mpesa_receipt = receipt
        txn.status = PaymentTransaction.Status.SUCCESS
        txn.save()
        _apply_success(txn)

    return Response(ACK)
