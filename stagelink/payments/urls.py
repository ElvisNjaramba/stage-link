from django.urls import path

from .views import mpesa_callback, mpesa_payment, payment_status

urlpatterns = [
    path("mpesa/", mpesa_payment),
    path("callback/", mpesa_callback),
    path("<int:pk>/status/", payment_status),
]
