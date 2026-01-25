from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.contrib.auth import login, logout
from django.contrib.auth.models import User
from django.contrib.auth.forms import AuthenticationForm
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Topic, KeyImage, UserFollow
from .serializers import TopicSerializer, KeyImageSerializer
from .forms import CustomUserCreationForm, UserProfileForm
import json


def index(request):
    """Main view for the keyboard interface - accessible to everyone"""
    return render(request, 'keyboard/index.html')


def register_view(request):
    """User registration view"""
    if request.method == 'POST':
        form = CustomUserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            # Create default topic for new user
            Topic.objects.create(user=user, name='Default')
            return redirect('keyboard:index')
    else:
        form = CustomUserCreationForm()
    return render(request, 'registration/register.html', {'form': form})


def login_view(request):
    """User login view"""
    if request.method == 'POST':
        form = AuthenticationForm(data=request.POST)
        if form.is_valid():
            login(request, form.get_user())
            return redirect('keyboard:index')
    else:
        form = AuthenticationForm()
    return render(request, 'registration/login.html', {'form': form})


def logout_view(request):
    """User logout view"""
    logout(request)
    return redirect('keyboard:login')


@login_required
def profile_view(request):
    """User profile edit view"""
    if request.method == 'POST':
        form = UserProfileForm(request.POST, instance=request.user)
        if form.is_valid():
            form.save()
            return redirect('keyboard:index')
    else:
        form = UserProfileForm(instance=request.user)
    return render(request, 'keyboard/profile.html', {'form': form})


@login_required
def others_view(request):
    """View to show other users' topics and keyboards"""
    # Get all public topics from other users (not the current user)
    topics = Topic.objects.filter(is_public=True).exclude(user=request.user).select_related('user').prefetch_related('key_images')
    
    return render(request, 'keyboard/others.html', {'topics': topics})


@login_required
def view_keyboard(request, topic_id):
    """View to display a full keyboard for a specific topic"""
    topic = get_object_or_404(Topic, id=topic_id)
    
    # Check if user can view this topic (owner or public)
    if topic.user != request.user and not topic.is_public:
        return redirect('keyboard:others')
    
    key_images = KeyImage.objects.filter(topic=topic)
    
    # Get all topics from the same user (only public ones if not the owner)
    if topic.user == request.user:
        user_topics = Topic.objects.filter(user=topic.user).prefetch_related('key_images')
    else:
        user_topics = Topic.objects.filter(user=topic.user, is_public=True).prefetch_related('key_images')
    
    # Check if current user is following this topic's owner
    is_following = UserFollow.objects.filter(follower=request.user, followed=topic.user).exists() if topic.user != request.user else False
    
    return render(request, 'keyboard/view_keyboard.html', {
        'topic': topic,
        'key_images': key_images,
        'is_owner': topic.user == request.user,
        'user_topics': user_topics,
        'is_following': is_following
    })


@login_required
def focus_view(request):
    """View to show keyboards from users that the current user is focusing on"""
    # Get users that current user is following
    following_ids = UserFollow.objects.filter(follower=request.user).values_list('followed_id', flat=True)
    
    # Get all public topics from followed users
    topics = Topic.objects.filter(is_public=True, user_id__in=following_ids).select_related('user').prefetch_related('key_images')
    
    return render(request, 'keyboard/focus.html', {
        'topics': topics,
        'following_ids': list(following_ids)
    })


@login_required
@require_http_methods(["POST"])
def toggle_follow(request, user_id):
    """Toggle follow/unfollow for a user"""
    if request.user.id == user_id:
        return JsonResponse({'error': 'Cannot follow yourself'}, status=400)
    
    user_to_follow = get_object_or_404(User, id=user_id)
    
    follow, created = UserFollow.objects.get_or_create(
        follower=request.user,
        followed=user_to_follow
    )
    
    if not created:
        # Already following, so unfollow
        follow.delete()
        return JsonResponse({'status': 'unfollowed', 'following': False})
    else:
        return JsonResponse({'status': 'followed', 'following': True})


class TopicViewSet(viewsets.ModelViewSet):
    """ViewSet for Topic model"""
    serializer_class = TopicSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Topic.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['patch'])
    def rename(self, request, pk=None):
        """Rename a topic"""
        topic = self.get_object()
        new_name = request.data.get('name')
        if not new_name:
            return Response({'error': 'Name is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        topic.name = new_name
        topic.save()
        serializer = self.get_serializer(topic)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'])
    def toggle_privacy(self, request, pk=None):
        """Toggle topic privacy (public/private)"""
        topic = self.get_object()
        is_public = request.data.get('is_public')
        if is_public is None:
            # Toggle if not specified
            topic.is_public = not topic.is_public
        else:
            topic.is_public = is_public
        topic.save()
        serializer = self.get_serializer(topic)
        return Response(serializer.data)


class KeyImageViewSet(viewsets.ModelViewSet):
    """ViewSet for KeyImage model"""
    serializer_class = KeyImageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Filter by user's topics
        return KeyImage.objects.filter(topic__user=self.request.user)

    def create(self, request, *args, **kwargs):
        """Create or update a key image"""
        topic_id = request.data.get('topic')
        key_value = request.data.get('key_value')
        
        # Verify topic belongs to user
        topic = get_object_or_404(Topic, id=topic_id, user=request.user)
        
        # Check if key image already exists for this topic and key
        key_image, created = KeyImage.objects.update_or_create(
            topic=topic,
            key_value=key_value,
            defaults={'image': request.FILES.get('image')}
        )
        
        serializer = self.get_serializer(key_image, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    @action(detail=False, methods=['delete'])
    def delete_by_key(self, request):
        """Delete a key image by topic and key_value"""
        topic_id = request.query_params.get('topic')
        key_value = request.query_params.get('key_value')
        
        if not topic_id or not key_value:
            return Response({'error': 'topic and key_value are required'}, status=status.HTTP_400_BAD_REQUEST)
        
        key_image = get_object_or_404(KeyImage, topic_id=topic_id, key_value=key_value, topic__user=request.user)
        key_image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
