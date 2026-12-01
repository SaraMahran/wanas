from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from .models import Quote, Mood
from .serializers import QuoteSerializer, MoodSerializer
import random


@api_view(['GET'])
@permission_classes([AllowAny])
def random_quote(request):
    mood_id = request.query_params.get('mood', None)
    lang = request.query_params.get('lang', 'ar')

    quotes = Quote.objects.filter(language=lang)
    if mood_id:
        quotes = quotes.filter(moods__id=mood_id)

    if not quotes.exists():
        return Response({'detail': 'No quotes found'}, status=status.HTTP_404_NOT_FOUND)

    quote = random.choice(list(quotes))
    serializer = QuoteSerializer(quote, context={'lang': lang})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def list_moods(request):
    lang = request.query_params.get('lang', 'ar')
    moods = Mood.objects.filter(quotes__language=lang).distinct()
    serializer = MoodSerializer(moods, many=True, context={'lang': lang})
    return Response(serializer.data)