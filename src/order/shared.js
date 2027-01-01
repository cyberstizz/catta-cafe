import { useCallback, useEffect, useRef, useState } from 'react'
import { CAFE } from '../data/cafe.js'

export const clock = (when) =>
  new Intl.DateTimeFormat('en-US', { timeZone: CAFE.timeZone, hour: 'numeric', minute: '2-digit' }).format(new Date(when))

export function save(key, value) {
  try {
    if (value == null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Storage is blocked: it just won't be remembered next time.
  }
}
export function load(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

// Asks again every few seconds. "failed" counts misses in a row.
export function usePoll(ask, every, on = true) {
  const [state, setState] = useState({ data: undefined, failed: 0, error: null })
  const latest = useRef(ask)
  const turn = useRef(0)
  useEffect(() => {
    latest.current = ask
  })
  const refresh = useCallback(async () => {
    const mine = ++turn.current
    try {
      const data = await latest.current()
      if (mine === turn.current) setState({ data, failed: 0, error: null })
    } catch (error) {
      if (mine === turn.current) setState((s) => ({ ...s, failed: s.failed + 1, error }))
    }
  }, [])
  useEffect(() => {
    if (!on) return undefined
    let timer
    let stopped = false
    const loop = async () => {
      await refresh()
      if (!stopped) timer = setTimeout(loop, every)
    }
    loop()
    const wake = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', wake)
    return () => {
      stopped = true
      turn.current++
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [every, on, refresh])
  return { ...state, refresh }
}
