import { Link } from 'react-router-dom'

const copy = {
  ar: {
    label: 'حفظ الاقتباس في المفضلة',
    prompt: 'انضم لونس علشان نحفظلك كل اقتباساتك المفضلة',
    join: 'انضم لونس',
    login: 'سجل دخولك لونس',
  },
  en: {
    label: 'Save quote to favorites',
    prompt: 'Create an account to save your favorite quotes',
    join: 'Join',
    login: 'Login',
  },
}

export function FavoriteButton({ lang, quote, favorites, showPrompt }) {
  const saved = Boolean(favorites?.quotes?.some(item => item.id === quote.id))

  return (
    <button
      type="button"
      className="btn-copy btn-favorite"
      aria-label={copy[lang].label}
      title={copy[lang].label}
      aria-pressed={favorites ? saved : undefined}
      disabled={Boolean(favorites && (!favorites.quotes || favorites.pendingIds.has(quote.id)))}
      onClick={() => favorites ? favorites.toggle(quote) : showPrompt()}
    >
      <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
    </button>
  )
}

export function FavoritePrompt({ lang }) {
  const { prompt, join, login } = copy[lang]
  return (
    <div className="favorite-prompt">
      <p role="status">{prompt}</p>
      <div className="favorite-prompt-links">
        <Link to="/register">{join}</Link>
        <Link to="/login">{login}</Link>
      </div>
    </div>
  )
}
