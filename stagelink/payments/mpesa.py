import base64
from datetime import datetime

import requests
from django.conf import settings

TIMEOUT = 20


def _timestamp():
    return datetime.now().strftime("%Y%m%d%H%M%S")


def _password(timestamp):
    raw = f"{settings.MPESA_SHORTCODE}{settings.MPESA_PASSKEY}{timestamp}"
    return base64.b64encode(raw.encode()).decode()


def get_token():
    url = f"{settings.MPESA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials"
    response = requests.get(
        url, auth=(settings.MPESA_KEY, settings.MPESA_SECRET), timeout=TIMEOUT
    )
    response.raise_for_status()
    return response.json()["access_token"]


def _post(path, payload):
    response = requests.post(
        f"{settings.MPESA_BASE_URL}{path}",
        json=payload,
        headers={"Authorization": f"Bearer {get_token()}"},
        timeout=TIMEOUT,
    )
    response.raise_for_status()
    return response.json()


def stk_push(phone, amount, account_ref, description="Stage Link payment"):
    timestamp = _timestamp()
    return _post(
        "/mpesa/stkpush/v1/processrequest",
        {
            "BusinessShortCode": settings.MPESA_SHORTCODE,
            "Password": _password(timestamp),
            "Timestamp": timestamp,
            "TransactionType": "CustomerPayBillOnline",
            "Amount": amount,
            "PartyA": phone,
            "PartyB": settings.MPESA_SHORTCODE,
            "PhoneNumber": phone,
            "CallBackURL": settings.MPESA_CALLBACK_URL,
            "AccountReference": account_ref,
            "TransactionDesc": description,
        },
    )


def stk_query(checkout_request_id):
    """Ask Daraja what actually happened to a given STK push."""
    timestamp = _timestamp()
    return _post(
        "/mpesa/stkpushquery/v1/query",
        {
            "BusinessShortCode": settings.MPESA_SHORTCODE,
            "Password": _password(timestamp),
            "Timestamp": timestamp,
            "CheckoutRequestID": checkout_request_id,
        },
    )
