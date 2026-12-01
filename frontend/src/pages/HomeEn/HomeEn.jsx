import { useState, useEffect } from 'react'
import MoodSelector from '../../components/MoodSelector/MoodSelector'
import { FavoriteButton, FavoritePrompt } from '../../components/QuoteCard/FavoriteControls'
import '../../components/QuoteCard/QuoteCard.css'
import '../Home/Home.css'
import './HomeEn.css'
import { getRandomQuote, getMoods } from '../../services/quotes'
import { CONTENT_WARNINGS } from '../../services/contentWarnings'

const LOADING_PHRASES = [
  'A book that knows the way to my heart',
  'Words of light that tickle the darkness of night',
  'Between my hands, a book that carries the whole world to me',
  'Imagination that softens the harshness of reality',
  'Wanas, a companion for the soul in nights of silence',
]

export default function HomeEn({ dark, favorites }) {
  const [quote, setQuote] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showMoods, setShowMoods] = useState(false)
  const [moods, setMoods] = useState([])
  const [lastQuoteId, setLastQuoteId] = useState(null)
  const [phraseIndex, setPhraseIndex] = useState(0)
  const [phraseVisible, setPhraseVisible] = useState(true)
  const [copied, setCopied] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [showFavoritePrompt, setShowFavoritePrompt] = useState(false)

  // A quote with a warning stays hidden until the reader chooses to show it
  const hidden = Boolean(quote && quote.content_warning) && !revealed
  const warningText = quote && quote.content_warning
    ? (CONTENT_WARNINGS[quote.content_warning]?.en ?? 'This quote may be sensitive')
    : ''

  useEffect(() => {
    getMoods('en').then(data => setMoods(data)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!loading) return
    const cycle = setInterval(() => {
      setPhraseVisible(false)
      setTimeout(() => {
        setPhraseIndex(i => (i + 1) % LOADING_PHRASES.length)
        setPhraseVisible(true)
      }, 400)
    }, 2200)
    return () => clearInterval(cycle)
  }, [loading])

  const fetchQuote = async (moodId = null, retries = 3) => {
    setLoading(true)
    setPhraseVisible(true)
    setShowMoods(false)
    setCopied(false)
    setRevealed(false)
    try {
      let data = await getRandomQuote(moodId, 'en')
      let attempts = 0
      while (data.id === lastQuoteId && attempts < retries) {
        data = await getRandomQuote(moodId, 'en')
        attempts++
      }
      setLastQuoteId(data.id)
      setQuote(data)
      setShowFavoritePrompt(false)
    } catch (err) {
      console.error('Failed to fetch quote', err)
    } finally {
      setLoading(false)
    }
  }

  const copyQuote = () => {
    if (!quote) return
    const author = quote.author || ''
    const book = quote.book ? `, ${quote.book}` : ''
    const text = `❝ ${quote.text} ❞\n\n— ${author}${book}`
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const renderQuoteText = (text) => {
    const lines = text.split('\n')
    if (lines.length > 1) {
      return lines.map((line, i) => <span key={i}>{line}</span>)
    }
    return text
  }

  return (
    <main className={`home home-en ${dark ? 'dark' : ''}`}>

      {!quote && !loading && (
        <section className="hero hero-en">
          <p className="hero-tagline">"She had nothing, in the face of the world of triviality surrounding her, but one weapon: Books!"</p>
          <p className="hero-author">— Milan Kundera</p>
          <p className="hero-sub">From my library, to you</p>
          <button className="btn-discover" onClick={() => fetchQuote()}>
            Discover Wanas
          </button>
        </section>
      )}

      {(quote || loading) && (
        <section className="quote-section">
          <article className={`quote-card quote-card-en ${dark ? 'dark' : ''}`}>

            <div className="quote-inner">
              <span className="quote-mark-open">"</span>

              {loading ? (
                <div className="quote-skeleton">
                  <p className={`loading-phrase ${phraseVisible ? 'visible' : ''}`}>
                    {LOADING_PHRASES[phraseIndex]}
                  </p>
                </div>
              ) : hidden ? (
                <div className="content-warning content-warning-en">
                  <p className="content-warning-text">{warningText}</p>
                  <button className="btn-reveal" onClick={() => setRevealed(true)}>
                    Show quote
                  </button>
                </div>
              ) : (
                <blockquote className="quote-text quote-text-en">
                  {renderQuoteText(quote.text)}
                </blockquote>
              )}

              <span className="quote-mark-close">"</span>
            </div>

            <footer className="quote-footer">
              {!loading && !hidden && (
                <>
                  <div className="quote-footer-buttons">
                    <button
                      className={`btn-copy ${copied ? 'copied' : ''}`}
                      onClick={copyQuote}
                      title="Copy quote"
                    >
                      {copied ? '✓' : '❝❞'}
                    </button>
                    <FavoriteButton
                      lang="en"
                      quote={quote}
                      favorites={favorites}
                      showPrompt={() => setShowFavoritePrompt(true)}
                    />
                  </div>
                  <div className="quote-meta quote-meta-en">
                    <span className="quote-author">— {quote.author}</span>
                    {quote.book && <span className="quote-book">{quote.book}</span>}
                  </div>
                </>
              )}
              {!loading && !hidden && !favorites && showFavoritePrompt && <FavoritePrompt lang="en" />}
            </footer>
          </article>

          {quote && (
            <div className="quote-actions">
              <button className="btn-secondary" onClick={() => fetchQuote()}>
                Another one
              </button>
              <button className="btn-mood" onClick={() => setShowMoods(s => !s)}>
                By mood
              </button>
            </div>
          )}

          {showMoods && !loading && (
            <MoodSelector
              dark={dark}
              moods={moods}
              onSelect={(mood) => {
                setShowMoods(false)
                fetchQuote(mood.id)
              }}
            />
          )}
        </section>
      )}

    </main>
  )
}
