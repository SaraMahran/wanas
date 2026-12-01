import { useState, useEffect } from 'react'
import MoodSelector from '../../components/MoodSelector/MoodSelector'
import { FavoriteButton, FavoritePrompt } from '../../components/QuoteCard/FavoriteControls'
import '../../components/QuoteCard/QuoteCard.css'
import './Home.css'
import { getRandomQuote, getMoods } from '../../services/quotes'
import { CONTENT_WARNINGS } from '../../services/contentWarnings'

const LOADING_PHRASES = [
  'ونيس يؤنس روحي في ليالى الصمت',
  'كتاب يعرف الطريق إلى قلبي',
  'كلمات من نور تدغدغ ظلمة الليل',
  'بين يديّ كتاب يحمل العالم كله إلي',
  'خيال يهوّن من قسوة الواقع',
]

export default function Home({ dark, favorites }) {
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
    ? (CONTENT_WARNINGS[quote.content_warning]?.ar ?? 'هذا الاقتباس قد يكون حساساً')
    : ''

  useEffect(() => {
    getMoods().then(data => setMoods(data)).catch(() => {})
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
      let data = await getRandomQuote(moodId)
      let attempts = 0
      while (data.id === lastQuoteId && attempts < retries) {
        data = await getRandomQuote(moodId)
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
    const book = quote.book ? `، ${quote.book}` : ''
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
    if (text.includes(' -') || text.startsWith('-')) {
      return text.split(/(?= -)/).map((line, i) => <span key={i}>{line.trim()}</span>)
    }
    return text
  }

  return (
    <main className={`home ${dark ? 'dark' : ''}`}>

      {/* Hero */}
      {!quote && !loading && (
        <section className="hero">
          <p className="hero-tagline">"فهي لم تكن تملك، في مقابلة عالم التفاهة الّذي يحيط بها، إلا سلاحاً واحداً: الكُتب!"</p>
          <p className="hero-author">— ميلان كونديرا</p>
          <p className="hero-sub">من مكتبتي، إليك</p>
          <button className="btn-discover" onClick={() => fetchQuote()}>
            اكتشف ونس
          </button>
        </section>
      )}

      {/* Quote card */}
      {(quote || loading) && (
        <section className="quote-section">
          <article className={`quote-card ${dark ? 'dark' : ''}`}>

            <div className="quote-inner">
              <span className="quote-mark-open">"</span>

              {loading ? (
                <div className="quote-skeleton">
                  <p className={`loading-phrase ${phraseVisible ? 'visible' : ''}`}>
                    {LOADING_PHRASES[phraseIndex]}
                  </p>
                </div>
              ) : hidden ? (
                <div className="content-warning">
                  <p className="content-warning-text">{warningText}</p>
                  <button className="btn-reveal" onClick={() => setRevealed(true)}>
                    عرض الاقتباس
                  </button>
                </div>
              ) : (
                <blockquote className="quote-text">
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
                      title="نسخ الاقتباس"
                    >
                      {copied ? '✓' : '❝❞'}
                    </button>
                    <FavoriteButton
                      lang="ar"
                      quote={quote}
                      favorites={favorites}
                      showPrompt={() => setShowFavoritePrompt(true)}
                    />
                  </div>
                  <div className="quote-meta">
                    <span className="quote-author">— {quote.author}</span>
                    {quote.book && <span className="quote-book">{quote.book}</span>}
                  </div>
                </>
              )}
              {!loading && !hidden && !favorites && showFavoritePrompt && <FavoritePrompt lang="ar" />}
            </footer>
          </article>

          {quote && (
            <div className="quote-actions">
              <button className="btn-secondary" onClick={() => fetchQuote()}>
                كمان واحدة
              </button>
              <button className="btn-mood" onClick={() => setShowMoods(s => !s)}>
                حسب المود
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
