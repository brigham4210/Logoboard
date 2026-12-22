from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Topic, KeyImage


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']


class KeyImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = KeyImage
        fields = ['id', 'key_value', 'image', 'image_url', 'created_at', 'updated_at']

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None


class TopicSerializer(serializers.ModelSerializer):
    key_images = KeyImageSerializer(many=True, read_only=True)

    class Meta:
        model = Topic
        fields = ['id', 'name', 'is_public', 'created_at', 'updated_at', 'key_images']
        read_only_fields = ['created_at', 'updated_at']
