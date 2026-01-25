from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User


class CustomUserCreationForm(UserCreationForm):
    email = forms.EmailField(required=False, help_text='Optional. Enter a valid email address.')
    nickname = forms.CharField(max_length=150, required=False, help_text='Optional. Your display name.', label='Nickname')

    class Meta:
        model = User
        fields = ('username', 'email', 'nickname', 'password1', 'password2')

    def save(self, commit=True):
        user = super().save(commit=False)
        user.email = self.cleaned_data['email']
        user.first_name = self.cleaned_data.get('nickname', '')  # Store nickname in first_name field
        if commit:
            user.save()
        return user


class UserProfileForm(forms.ModelForm):
    email = forms.EmailField(required=False)
    nickname = forms.CharField(max_length=150, required=False, help_text='Optional. Your display name.', label='Nickname')

    class Meta:
        model = User
        fields = ('email', 'nickname')

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Pre-populate nickname from first_name
        if self.instance and self.instance.first_name:
            self.initial['nickname'] = self.instance.first_name

    def save(self, commit=True):
        user = super().save(commit=False)
        user.first_name = self.cleaned_data.get('nickname', '')
        if commit:
            user.save()
        return user
