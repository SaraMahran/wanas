from django.urls import path
from . import views

urlpatterns = [
    path('random/', views.random_quote, name='random_quote'),
    path('moods/', views.list_moods, name='list_moods'),
    path('favorites/', views.favorites, name='favorites'),
    path('favorites/<int:quote_id>/', views.delete_favorite, name='delete_favorite'),
]
