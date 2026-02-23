from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth.models import User
from .models import Profile, CreatorProfile


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        profile = Profile.objects.create(user=instance)

        # Optional: auto-create CreatorProfile if needed
        if profile.role == "creator":
            CreatorProfile.objects.create(profile=profile)