# authentication/models.py
from django.contrib.auth.models import User
from django.db import models

class Profile(models.Model):
    ROLE_CHOICES = (
        ('user', 'User'),
        ('creator', 'Creator'),
    )

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='user')
    phone = models.CharField(max_length=20, blank=True, null=True)  # 👈 add this
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    bio = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.user.username


class CreatorProfile(models.Model):
    profile = models.OneToOneField(Profile, on_delete=models.CASCADE)
    stage_name = models.CharField(max_length=100, blank=True)  # ✅ FIX
    verified = models.BooleanField(default=False)
    can_go_live = models.BooleanField(default=False)
    onboarding_paid = models.BooleanField(default=False)

    def __str__(self):
        return self.stage_name or self.profile.user.username

