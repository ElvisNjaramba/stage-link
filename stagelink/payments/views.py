from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
from authentication.models import CreatorProfile
from .mpesa import stk_push
import json

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mpesa_payment(request):
    user = request.user

    if user.profile.role != "creator":
        return Response({"error": "Not a creator"}, status=403)

    phone = user.profile.phone

    if not phone or not phone.startswith("254"):
        return Response(
            {"error": "Phone must be in format 2547XXXXXXXX"},
            status=400
        )

    account_ref = str(user.id)

    response = stk_push(phone, 1000, account_ref)

    return Response({
        "status": "stk_sent",
        "mpesa": response
    })


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def mpesa_callback(request):
    data = request.data

    stk = data.get("Body", {}).get("stkCallback", {})
    result_code = stk.get("ResultCode")

    if result_code != 0:
        return Response({"status": "failed"})

    metadata = stk.get("CallbackMetadata", {}).get("Item", [])

    values = {item["Name"]: item.get("Value") for item in metadata}

    account_ref = values.get("AccountReference")

    if not account_ref:
        return Response({"error": "Missing account reference"}, status=400)

    try:
        user_id = int(account_ref)
        creator = CreatorProfile.objects.get(profile__user__id=user_id)
        creator.onboarding_paid = True
        creator.can_go_live = True
        creator.save()
    except CreatorProfile.DoesNotExist:
        return Response({"error": "Creator profile not found"}, status=404)

    return Response({"status": "success"})
