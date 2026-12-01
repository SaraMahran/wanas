import api from './api'

const favoritesUrl = '/api/quotes/favorites/'

export async function getFavorites() {
  const { data } = await api.get(favoritesUrl)
  return data
}

export function saveFavorite(quoteId) {
  return api.post(favoritesUrl, { quote_id: quoteId })
}

export function deleteFavorite(quoteId) {
  return api.delete(`${favoritesUrl}${quoteId}/`)
}
