from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'topics', views.TopicViewSet, basename='topic')
router.register(r'key-images', views.KeyImageViewSet, basename='keyimage')

app_name = 'keyboard'

urlpatterns = [
    path('', views.index, name='index'),
    path('register/', views.register_view, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('profile/', views.profile_view, name='profile'),
    path('others/', views.others_view, name='others'),
    path('focus/', views.focus_view, name='focus'),
    path('keyboard/<int:topic_id>/', views.view_keyboard, name='view_keyboard'),
    path('toggle-follow/<int:user_id>/', views.toggle_follow, name='toggle_follow'),
    path('api/', include(router.urls)),
]
