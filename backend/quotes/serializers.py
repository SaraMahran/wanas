from rest_framework import serializers
from .models import Quote, Mood


class MoodSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()

    class Meta:
        model = Mood
        fields = ['id', 'name', 'name_en', 'emoji', 'display_name']

    def get_display_name(self, obj):
        lang = self.context.get('lang', 'ar')
        if lang == 'en' and obj.name_en:
            return obj.name_en
        return obj.name


class QuoteSerializer(serializers.ModelSerializer):
    moods = MoodSerializer(many=True, read_only=True)

    class Meta:
        model = Quote
        fields = ['id', 'text', 'author', 'book', 'moods', 'keywords', 'language', 'content_warning', 'created_at']


class FavoriteInputSerializer(serializers.Serializer):
    quote_id = serializers.PrimaryKeyRelatedField(queryset=Quote.objects.all(), source='quote')
