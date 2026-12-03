from django.contrib import admin

from .models import PaymentTransaction


@admin.register(PaymentTransaction)
class PaymentTransactionAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "purpose", "amount", "status", "mpesa_receipt", "created_at")
    list_filter = ("status", "purpose")
    search_fields = ("user__username", "phone", "checkout_request_id", "mpesa_receipt")
    readonly_fields = [f.name for f in PaymentTransaction._meta.fields]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
