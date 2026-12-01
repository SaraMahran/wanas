import api from './api'

// Get a random quote, optionally filtered by mood ID and language
export const getRandomQuote = async (moodId = null, lang = 'ar') => {
  let url = `/api/quotes/random/?lang=${lang}`
  if (moodId) url += `&mood=${moodId}`
  const res = await api.get(url)
  return res.data
}

// Get all moods from the database, filtered by language
export const getMoods = async (lang = 'ar') => {
  const res = await api.get(`/api/quotes/moods/?lang=${lang}`)
  return res.data
}