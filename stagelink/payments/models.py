from django.conf import settings
from django.db import models


class PaymentTransaction(models.Model):
    """One row per STK push. This is the source of truth for every M-Pesa
    payment: the callback is matched to a row by checkout_request_id and is
    never trusted on its own."""

    class Purpose(models.TextChoices):
        CREATOR_ACTIVATION = "creator_activation", "Creator activation"
        # Later: TOKEN_TOPUP, TICKET

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        SUCCESS = "success", "Success"
        FAILED = "failed", "Failed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="payment_transactions",
    )
    purpose = models.CharField(max_length=32, choices=Purpose.choices)
    amount = models.PositiveIntegerField(help_text="Whole KES")
    phone = models.CharField(max_length=20)

    merchant_request_id = models.CharField(max_length=64, blank=True)
    checkout_request_id = models.CharField(
        max_length=64, unique=True, null=True, blank=True
    )
    mpesa_receipt = models.CharField(
        max_length=32, unique=True, null=True, blank=True
    )

    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.PENDING, db_index=True
    )
    result_code = models.IntegerField(null=True, blank=True)
    result_desc = models.CharField(max_length=255, blank=True)
    raw_callback = models.JSONField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.purpose} {self.amount} KES [{self.status}] #{self.pk}"
