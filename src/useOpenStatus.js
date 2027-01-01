import { useEffect, useState } from 'react'
import { CAFE } from './data/cafe.js'

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function hourLabel(h) {
  const hour = Math.floor(h)
  const minutes = Math.round((h - hour) * 60)
  const twelve = hour % 12 === 0 ? 12 : hour % 12
  return twelve + (minutes ? ':' + String(minutes).padStart(2, '0') : '') + (hour % 24 < 12 ? ' AM' : ' PM')
}

// Works out open or closed from the cafe's own clock, wherever the visitor is.
export function getStatus(now = new Date(), force = null) {
  const parts = {}
  new Intl.DateTimeFormat('en-US', {
    timeZone: CAFE.timeZone,
    weekday: 'long',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  })
    .formatToParts(now)
    .forEach((p) => (parts[p.type] = p.value))

  const today = DAYS.indexOf(parts.weekday)
  const time = Number(parts.hour) + Number(parts.minute) / 60
  const hours = CAFE.hours[today]
  const reallyOpen = Boolean(hours) && time >= hours[0] && time < hours[1]
  const open = force === 'on' ? true : force === 'off' ? false : reallyOpen

  if (open) {
    const closes = hourLabel((hours || CAFE.hours.find(Boolean))[1])
    return { open, today, short: `Open now, until ${closes}`, long: `The lamps are on. We’re open until ${closes}.` }
  }

  // Next time the doors open: later today, or the next day with hours.
  for (let i = 0; i <= 7; i++) {
    const day = (today + i) % 7
    const next = CAFE.hours[day]
    if (!next || (i === 0 && time >= next[0])) continue
    const when = i === 0 ? 'today' : i === 1 ? 'tomorrow' : DAYS[day]
    return { open, today, short: 'Closed right now', long: `We’re closed right now. Doors open ${when} at ${hourLabel(next[0])}.` }
  }
  return { open, today, short: 'Closed right now', long: 'We’re closed right now.' }
}

// Add ?lights=on or ?lights=off to the address to show either look in a demo.
const force = new URLSearchParams(window.location.search).get('lights')

export function useOpenStatus() {
  const [status, setStatus] = useState(() => getStatus(new Date(), force))
  useEffect(() => {
    const timer = setInterval(() => setStatus(getStatus(new Date(), force)), 30000)
    return () => clearInterval(timer)
  }, [])
  return status
}
