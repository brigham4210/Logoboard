from django import forms
from django.contrib.auth.models import User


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
