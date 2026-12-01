from django.db import models
from pgvector.django import VectorField
from users.models import UserProfile


class Mood(models.Model):
    name = models.CharField(max_length=50, unique=True)
    name_en = models.CharField(max_length=50, blank=True, null=True)
    emoji = models.CharField(max_length=10)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.emoji} {self.name}"


class Quote(models.Model):
    LANGUAGE_CHOICES = [
        ('ar', 'Arabic'),
        ('en', 'English'),
    ]

    CONTENT_WARNING_CHOICES = [
        ('eating_disorders', 'Eating disorders'),
        ('self_harm', 'Self-harm'),
    ]

    text = models.TextField()
    author = models.CharField(max_length=255)
    book = models.CharField(max_length=255, blank=True, null=True)
    moods = models.ManyToManyField(Mood, related_name='quotes')
    embedding = VectorField(dimensions=384, blank=True, null=True)
    keywords = models.CharField(
        max_length=500,
        blank=True,
        null=True,
        help_text="Comma-separated keywords e.g. hope, loss, time, identity"
    )
    language = models.CharField(
        max_length=2,
        choices=LANGUAGE_CHOICES,
        default='ar',
    )
    content_warning = models.CharField(
        max_length=30,
        choices=CONTENT_WARNING_CHOICES,
        blank=True,
        default='',
        help_text="Leave empty for most quotes. If set, readers see a warning before the quote."
    )
    added_by = models.ForeignKey(
        UserProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='quotes'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'"{self.text[:50]}" — {self.author}'


class Favorite(models.Model):
    user = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='favorites')
    quote = models.ForeignKey(Quote, on_delete=models.CASCADE, related_name='favorites')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user', 'quote'], name='unique_user_quote_favorite'),
        ]
