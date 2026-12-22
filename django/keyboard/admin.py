from django.contrib import admin
from .models import Topic, KeyImage


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'created_at', 'updated_at']
    list_filter = ['user', 'created_at']
    search_fields = ['name', 'user__username']
    ordering = ['-created_at']


@admin.register(KeyImage)
class KeyImageAdmin(admin.ModelAdmin):
    list_display = ['topic', 'key_value', 'created_at']
    list_filter = ['topic__user', 'topic', 'created_at']
    search_fields = ['topic__name', 'key_value', 'topic__user__username']
    ordering = ['-created_at']
