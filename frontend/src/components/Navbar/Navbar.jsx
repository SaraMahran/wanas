import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { isLoggedIn } from '../../services/auth'
import './Navbar.css'

export default function Navbar({ dark, setDark }) {
  const location = useLocation()
  const english = location.pathname.startsWith('/en')
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className={`navbar ${dark ? 'dark' : ''}`} dir={english ? 'ltr' : 'rtl'}>
      <Link to="/" className="navbar-logo" onClick={() => setMenuOpen(false)}>
        <img src="/logo.png" alt="Wanas ونس" className="logo-img" />
      </Link>

      <button
        className={`hamburger ${menuOpen ? 'open' : ''}`}
        onClick={() => setMenuOpen(o => !o)}
        aria-label="Toggle menu"
      >
        <span />
        <span />
        <span />
      </button>

      <div className={`navbar-right ${menuOpen ? 'menu-open' : ''}`}>
        {isLoggedIn() && (
          <Link
            to="/favorites"
            className={`nav-link ${location.pathname === '/favorites' ? 'nav-link-active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            <bdi lang={english ? 'en' : 'ar'}>{english ? 'Favorites' : 'المفضلة'}</bdi>
          </Link>
        )}
        <Link
          to="/login"
          className={`nav-link nav-login ${location.pathname === '/login' ? 'nav-link-active' : ''}`}
          onClick={() => setMenuOpen(false)}
        >
          <bdi lang={english ? 'en' : 'ar'}>{english ? 'Login' : 'سجل دخولك'}</bdi>
        </Link>
        <Link
          to="/register"
          className={`nav-link-accent ${location.pathname === '/register' ? 'nav-link-accent-active' : ''}`}
          onClick={() => setMenuOpen(false)}
        >
          <bdi lang={english ? 'en' : 'ar'}>{english ? 'Join' : 'انضم لونس'}</bdi>
        </Link>

        <div className="navbar-preferences">
          <button
            className="theme-toggle"
            onClick={() => setDark(d => !d)}
            aria-label="Toggle theme"
          >
            {dark ? '☀️' : '🌙'}
          </button>
          <Link
            to={english ? '/' : '/en'}
            className="nav-link nav-language"
            lang={english ? 'ar' : 'en'}
            onClick={() => setMenuOpen(false)}
          >
            <bdi>{english ? 'عربي' : 'EN'}</bdi>
          </Link>
        </div>
      </div>
    </nav>
  )
}
