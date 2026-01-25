from django.db import models
from django.contrib.auth.models import User


class UserFollow(models.Model):
    """Model to track user follows/focuses"""
    follower = models.ForeignKey(User, on_delete=models.CASCADE, related_name='following')
    followed = models.ForeignKey(User, on_delete=models.CASCADE, related_name='followers')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['follower', 'followed']
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.follower.username} follows {self.followed.username}"


class Topic(models.Model):
    """Topic model for organizing keyboard layouts"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='topics')
    name = models.CharField(max_length=100)
    is_public = models.BooleanField(default=True)  # Privacy setting
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['created_at']
        unique_together = ['user', 'name']

    def __str__(self):
        return f"{self.user.username} - {self.name}"


class KeyImage(models.Model):
    """KeyImage model for storing custom images for keyboard keys"""
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='key_images')
    key_value = models.CharField(max_length=20)  # The key identifier (e.g., 'a', 'Enter', etc.)
    image = models.ImageField(upload_to='key_images/')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['topic', 'key_value']

    def __str__(self):
        return f"{self.topic} - {self.key_value}"
