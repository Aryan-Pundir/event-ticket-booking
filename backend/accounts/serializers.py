from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]
        extra_kwargs = {"email": {"required": False}}

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)  # hashes the password


class LoginSerializer(TokenObtainPairSerializer):
    """Adds the username and admin flag to the login response (the UI shows admin tools from it)."""

    def validate(self, attrs):
        data = super().validate(attrs)
        data["username"] = self.user.username
        data["is_admin"] = self.user.is_staff
        return data
