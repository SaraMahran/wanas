from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .models import Quote, Mood, Favorite
from .serializers import QuoteSerializer, MoodSerializer, FavoriteInputSerializer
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


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def favorites(request):
    profile = request.user.profile
    if request.method == 'GET':
        saved = (
            Favorite.objects.filter(user=profile)
            .select_related('quote')
            .prefetch_related('quote__moods')
            .order_by('-created_at', '-pk')
        )
        return Response([
            QuoteSerializer(favorite.quote, context={'lang': favorite.quote.language}).data
            for favorite in saved
        ])

    serializer = FavoriteInputSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    favorite, created = Favorite.objects.get_or_create(user=profile, **serializer.validated_data)
    return Response(
        {'quote_id': favorite.quote_id},
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_favorite(request, quote_id):
    Favorite.objects.filter(user=request.user.profile, quote_id=quote_id).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
