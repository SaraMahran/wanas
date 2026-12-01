import { useEffect, useRef, useState } from 'react'
import { getFavorites, saveFavorite, deleteFavorite } from '../../services/favorites'

export default function useFavorites() {
  const [quotes, setQuotes] = useState(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [hiddenIds, setHiddenIds] = useState(() => new Set())
  const [pendingIds, setPendingIds] = useState(() => new Set())
  const initialRequest = useRef(null)

  useEffect(() => {
    let active = true
    initialRequest.current ??= getFavorites()
    initialRequest.current.then(data => {
      if (active) setQuotes(data)
    }).catch(() => {
      if (active) setLoadFailed(true)
    })
    return () => { active = false }
  }, [])

  async function toggle(quote) {
    const id = quote.id
    if (!quotes || pendingIds.has(id)) return

    const wasSaved = quotes.some(saved => saved.id === id)
    setPendingIds(ids => new Set(ids).add(id))
    if (wasSaved) {
      setHiddenIds(ids => new Set(ids).add(id))
    } else {
      setQuotes(items => [quote, ...items])
    }

    try {
      if (wasSaved) {
        await deleteFavorite(id)
        setQuotes(items => items.filter(item => item.id !== id))
      } else {
        await saveFavorite(id)
      }
    } catch {
      if (!wasSaved) setQuotes(items => items.filter(item => item.id !== id))
    } finally {
      setPendingIds(ids => {
        const next = new Set(ids)
        next.delete(id)
        return next
      })
      setHiddenIds(ids => {
        const next = new Set(ids)
        next.delete(id)
        return next
      })
    }
  }

  return {
    quotes: quotes?.filter(quote => !hiddenIds.has(quote.id)),
    loadFailed,
    pendingIds,
    toggle,
  }
}
