from rest_framework import serializers

from .models import PaymentTransaction


class StkInitiatedSerializer(serializers.Serializer):
    status = serializers.CharField()
    transaction_id = serializers.IntegerField()


class PaymentStatusSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    purpose = serializers.ChoiceField(choices=PaymentTransaction.Purpose.choices)
    amount = serializers.IntegerField()
    status = serializers.ChoiceField(choices=PaymentTransaction.Status.choices)
    result_desc = serializers.CharField(allow_blank=True)


class DarajaAckSerializer(serializers.Serializer):
    ResultCode = serializers.IntegerField()
    ResultDesc = serializers.CharField()
