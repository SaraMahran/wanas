import { useState } from 'react'
import { FavoriteButton } from '../components/QuoteCard/FavoriteControls'
import { CONTENT_WARNINGS } from '../services/contentWarnings'
import '../components/QuoteCard/QuoteCard.css'
import './Home/Home.css'
import './HomeEn/HomeEn.css'

function SavedQuote({ quote, dark, favorites }) {
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)
  const english = quote.language === 'en'
  const hidden = Boolean(quote.content_warning) && !revealed
  const warning = CONTENT_WARNINGS[quote.content_warning]?.[quote.language]
    ?? (english ? 'This quote may be sensitive' : 'هذا الاقتباس قد يكون حساساً')

  async function copyQuote() {
    const book = quote.book ? `${english ? ', ' : '، '}${quote.book}` : ''
    const text = english ? `❝ ${quote.text} ❞` : `❝\n${quote.text}\n❞`
    await navigator.clipboard.writeText(`${text}\n\n— ${quote.author}${book}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const lines = quote.text.split('\n')
  if (!english && lines.length === 1 && /(^-| -)/.test(quote.text)) {
    lines.splice(0, 1, ...quote.text.split(/(?= -)/).map(line => line.trim()))
  }

  return (
    <article
      className={`quote-card ${english ? 'quote-card-en' : ''} ${dark ? 'dark' : ''}`}
      dir={english ? 'ltr' : 'rtl'}
      lang={quote.language}
    >
      <div className="quote-inner">
        <span className="quote-mark-open">"</span>
        {hidden ? (
          <div className={`content-warning ${english ? 'content-warning-en' : ''}`}>
            <p className="content-warning-text">{warning}</p>
            <button type="button" className="btn-reveal" onClick={() => setRevealed(true)}>
              {english ? 'Show quote' : 'عرض الاقتباس'}
            </button>
          </div>
        ) : (
          <blockquote className={`quote-text ${english ? 'quote-text-en' : ''}`}>
            {lines.length > 1 ? lines.map((line, index) => <span key={index}>{line}</span>) : lines[0]}
          </blockquote>
        )}
        <span className="quote-mark-close">"</span>
      </div>
      <footer className="quote-footer">
        {!hidden && (
          <>
            <div className="quote-footer-buttons">
              <button
                type="button"
                className={`btn-copy ${copied ? 'copied' : ''}`}
                onClick={copyQuote}
                title={english ? 'Copy quote' : 'نسخ الاقتباس'}
              >
                {copied ? '✓' : '❝❞'}
              </button>
              <FavoriteButton lang={quote.language} quote={quote} favorites={favorites} />
            </div>
            <div className={`quote-meta ${english ? 'quote-meta-en' : ''}`}>
              <span className="quote-author">— {quote.author}</span>
              {quote.book && <span className="quote-book">{quote.book}</span>}
            </div>
          </>
        )}
      </footer>
    </article>
  )
}

export default function Favorites({ dark, favorites }) {
  const { quotes, loadFailed } = favorites

  return (
    <main className={`home home-en ${dark ? 'dark' : ''}`}>
      <section className="quote-section">
        <h1>Favorites</h1>
        {loadFailed && <p role="status">Could not load favorites</p>}
        {!quotes && !loadFailed && <p role="status">Loading favorites…</p>}
        {quotes?.length === 0 && <p>No favorites yet</p>}
        {quotes?.map(quote => (
          <SavedQuote key={quote.id} quote={quote} dark={dark} favorites={favorites} />
        ))}
      </section>
    </main>
  )
}
