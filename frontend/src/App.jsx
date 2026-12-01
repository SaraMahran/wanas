import { useState, useEffect, useRef } from 'react'
import { BrowserRouter, Navigate, Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar/Navbar'
import Home from './pages/Home/Home'
import HomeEn from './pages/HomeEn/HomeEn'
import Login from './pages/Login'
import Register from './pages/Register'
import Favorites from './pages/Favorites'
import useFavorites from './components/QuoteCard/useFavorites'
import { isLoggedIn } from './services/auth'

function AppRoutes({ dark, setDark, favorites }) {
  return (
    <>
      <Navbar dark={dark} setDark={setDark} />
      <Routes>
        <Route path="/" element={<Home dark={dark} favorites={favorites} />} />
        <Route path="/en" element={<HomeEn dark={dark} favorites={favorites} />} />
        <Route path="/login" element={<Login dark={dark} />} />
        <Route path="/register" element={<Register dark={dark} />} />
        <Route
          path="/favorites"
          element={favorites ? <Favorites dark={dark} favorites={favorites} /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </>
  )
}

function SignedInRoutes(props) {
  const favorites = useFavorites()
  return <AppRoutes {...props} favorites={favorites} />
}

function SessionRoutes(props) {
  const location = useLocation()
  const navigate = useNavigate()
  const lastLocation = useRef(null)

  useEffect(() => {
    if (lastLocation.current === location) return
    const firstLoad = lastLocation.current === null
    lastLocation.current = location

    const { pathname } = location
    try {
      if (firstLoad && pathname === '/' && localStorage.getItem('wanas-lang') === 'en') {
        navigate('/en', { replace: true })
        return
      }

      if (pathname === '/') {
        localStorage.setItem('wanas-lang', 'ar')
      } else if (pathname.startsWith('/en')) {
        localStorage.setItem('wanas-lang', 'en')
      }
    } catch {
      // Language preference is optional when browser storage is unavailable.
    }
  }, [location, navigate])

  return isLoggedIn() ? <SignedInRoutes {...props} /> : <AppRoutes {...props} />
}

function App() {
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('wanas-theme') === 'dark'
  })

  useEffect(() => {
    document.body.classList.toggle('dark', dark)
    localStorage.setItem('wanas-theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <BrowserRouter>
      <SessionRoutes dark={dark} setDark={setDark} />
    </BrowserRouter>
  )
}

export default App
