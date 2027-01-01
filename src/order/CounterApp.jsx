import { useCallback, useEffect, useRef, useState } from 'react'
import logo from '../assets/catta-logo.png'
import { api, isLive } from './api.js'
import { TABS, money } from './catalog.js'
import { clock, load, save, usePoll } from './shared.js'
import { chime, unlockSound } from './sound.js'

const REASONS = [
  ['Something just sold out', 'something you ordered just sold out'],
  ['We’re too busy right now', 'the kitchen is too busy right now'],
  ['We’re closing', 'the café is closing'],
]
const MINUTES = [5, 10, 15, 20, 30, 45]

export default function CounterApp({ onRinging, autoStart = false }) {
  const [token, setToken] = useState(() => (isLive ? load('catta-counter') : autoStart ? 'this-device' : null))
  const leave = useCallback(() => { save('catta-counter', null); setToken(null) }, [])
  useEffect(() => unlockSound(), [])
  if (!token) return <SignIn onIn={(t) => { if (isLive) save('catta-counter', t); setToken(t) }} />
  return <Board token={token} onLeave={leave} onRinging={onRinging} />
}

function SignIn({ onIn }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const go = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const token = await api.login(code)
      if (token) return onIn(token)
      setError('That passcode didn’t match. Please try again.')
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
    return undefined
  }
  return (
    <div className="c-counter c-signin">
      <form onSubmit={go}>
        <img src={logo} alt="Catta Artisan Café" width="190" height="91" />
        <h1>Counter</h1>
        {isLive && <label>Passcode<input type="password" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="current-password" /></label>}
        <p className="c-error" role="alert">{error}</p>
        <button type="submit" disabled={busy}>{busy ? 'Opening…' : 'Start taking orders'}</button>
        <p>Turn the volume up. New orders ring.</p>
      </form>
    </div>
  )
}

function Board({ token, onLeave, onRinging }) {
  const [tab, setTab] = useState('orders')
  const [sound, setSound] = useState(true)
  const [problem, setProblem] = useState('')
  const { data, failed, error, refresh } = usePoll(() => api.counter(token), isLive ? 2000 : 700)
  const tried = useRef(new Set())

  useEffect(() => {
    if (error?.message === 'SIGN_IN') onLeave()
  }, [error, onLeave])

  // Emails go out once per change. If one can't be sent, the order page still updates.
  useEffect(() => {
    for (const m of data?.mail || []) {
      const key = m.id + m.status
      if (tried.current.has(key)) continue
      tried.current.add(key)
      api.email(token, m.id).catch(() => {})
    }
  }, [data, token])

  // Keeps the tablet from going to sleep, where the browser allows it.
  useEffect(() => {
    let lock
    const hold = () => document.visibilityState === 'visible' && navigator.wakeLock?.request('screen').then((l) => { lock = l }).catch(() => {})
    hold()
    document.addEventListener('visibilitychange', hold)
    return () => {
      document.removeEventListener('visibilitychange', hold)
      lock?.release()
    }
  }, [])

  const act = async (fn) => {
    setProblem('')
    try {
      await fn()
      await refresh()
      return true
    } catch (e) {
      setProblem(e.offline ? 'That didn’t save. Check the Wi-Fi and try again.' : e.message)
      return false
    }
  }

  const orders = data?.orders || []
  const fresh = orders.filter((o) => o.status === 'new')
  const making = orders.filter((o) => o.status === 'making').sort((a, b) => a.dueAt.localeCompare(b.dueAt))
  const ready = orders.filter((o) => o.status === 'ready')
  const offline = failed > 1
  const ringing = fresh.length > 0 && !offline
  const wait = data?.wait ?? 10
  const paused = data?.paused ?? false
  const soundButton = <button type="button" className="c-outline" aria-pressed={sound} onClick={() => setSound(!sound)}>{sound ? 'Sound on' : 'Sound off'}</button>

  useEffect(() => { onRinging?.(ringing) }, [ringing, onRinging])

  return (
    <div className="c-counter">
      <header className="c-head">
        <img src={logo} alt="Catta Artisan Café" width="92" height="44" />
        <div className="c-tabs">
          <button type="button" aria-pressed={tab === 'orders'} onClick={() => setTab('orders')}>Orders</button>
          <button type="button" aria-pressed={tab === 'stock'} onClick={() => setTab('stock')}>Sold out</button>
        </div>
        <div className="c-wait" role="group" aria-label="Wait time">
          <button type="button" className="c-outline" aria-label="Shorter wait" onClick={() => act(() => api.set(token, Math.max(5, wait - 5), paused))}>−</button>
          <div>Wait time<b>{wait} min</b></div>
          <button type="button" className="c-outline" aria-label="Longer wait" onClick={() => act(() => api.set(token, Math.min(60, wait + 5), paused))}>+</button>
        </div>
        {soundButton}
        <button type="button" className={paused ? 'c-pause c-paused' : 'c-pause'} onClick={() => act(() => api.set(token, wait, !paused))}>{paused ? 'Resume orders' : 'Pause orders'}</button>
      </header>
      {offline && <div className="c-offline" role="alert"><b>No connection. Online ordering is off.</b>The website tells customers to call. It turns back on by itself when you reconnect.</div>}
      {paused && !offline && <div className="c-note" role="status">Online orders are paused. Customers see your phone number instead.</div>}
      {problem && !ringing && <div className="c-offline" role="alert">{problem}</div>}
      {tab === 'orders' ? (
        <div className="c-cols">
          <Column title={`Making (${making.length})`} empty="Nothing to make. New orders ring and fill this screen." orders={making} button="It’s ready" onNext={(o) => act(() => api.answer(token, o.id, 'ready'))} />
          <Column title={`Ready for pickup (${ready.length})`} empty="Nothing waiting for pickup." orders={ready} button="Picked up" quiet onNext={(o) => act(() => api.answer(token, o.id, 'done'))} />
        </div>
      ) : (
        <Stock sold={data?.sold || []} onChange={(id, out) => act(() => api.stock(token, id, out))} />
      )}
      {ringing && (
        <Ring key={fresh[0].id} order={fresh[0]} more={fresh.length - 1} wait={wait} sound={sound} soundButton={soundButton} problem={problem}
          onAnswer={(status, mins, reason) => act(() => api.answer(token, fresh[0].id, status, mins, reason))} />
      )}
    </div>
  )
}

function Column({ title, empty, orders, button, quiet, onNext }) {
  return (
    <section className="c-col">
      <h2>{title}</h2>
      {!orders.length && <p>{empty}</p>}
      {orders.map((o) => (
        <article key={o.id} className="c-ticket">
          <div className="c-ticket-top"><h3><span>{o.no}</span> {o.name}</h3><b>{o.status === 'making' ? `Due ${clock(o.dueAt)}` : 'Waiting'}</b></div>
          <ul>{o.items.map((i, k) => <li key={k}><b>{i.q}× {i.name}</b> {i.mods}</li>)}</ul>
          <NextButton quiet={quiet} onGo={() => onNext(o)}>{button}</NextButton>
        </article>
      ))}
    </section>
  )
}

function NextButton({ quiet, onGo, children }) {
  const [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true)
    await onGo()
    setBusy(false)
  }
  return <button type="button" className={quiet ? 'c-next c-quiet' : 'c-next'} disabled={busy} onClick={go}>{children}</button>
}

function Stock({ sold, onChange }) {
  const [tab, setTab] = useState(0)
  return (
    <div className="c-stock">
      <h2>What’s left today</h2>
      <p>Tap an item when it runs out. It leaves the website right away and comes back tomorrow morning.</p>
      <div className="c-stock-tabs" role="group" aria-label="Menu sections">
        {TABS.map((t, k) => <button key={t.tab} type="button" className="o-chip" aria-pressed={k === tab} onClick={() => setTab(k)}>{t.tab}</button>)}
      </div>
      <div className="c-stock-grid">
        {TABS[tab].groups.flatMap((g) => g.items).map((i) => {
          const out = sold.includes(i.id)
          return <button key={i.id} type="button" aria-pressed={out} onClick={() => onChange(i.id, !out)}>{i.name}<b>{out ? 'Sold out, tap to bring back' : 'Available'}</b></button>
        })}
      </div>
    </div>
  )
}

function Ring({ order, more, wait, sound, soundButton, problem, onAnswer }) {
  const [mins, setMins] = useState(MINUTES.includes(wait) ? wait : MINUTES.find((m) => m > wait) || 45)
  const [refusing, setRefusing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [started] = useState(() => Date.now() - order.waited * 1000)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const waited = Math.max(0, Math.floor((now - started) / 1000))
  const loud = waited > 30
  useEffect(() => {
    if (!sound) return undefined
    chime(loud)
    const t = setInterval(() => chime(loud), 3000)
    return () => clearInterval(t)
  }, [sound, loud])
  const due = Math.max(order.wantAt ? Date.parse(order.wantAt) : 0, now + mins * 60000)
  const answer = async (...args) => {
    setBusy(true)
    if (!(await onAnswer(...args))) setBusy(false)
  }
  return (
    <div className="c-ring" role="alertdialog" aria-label={`New order from ${order.name}`}>
      <div className="c-ring-top">
        <h2>New order</h2>
        <p>Waiting {Math.floor(waited / 60)}:{String(waited % 60).padStart(2, '0')}{waited >= 120 && '. Cancels itself at 5:00'}{more > 0 && `. ${more} more after this`}</p>
        {soundButton}
      </div>
      <div className="c-ring-main">
        <div className="c-ring-ticket">
          <div className="c-ticket-top"><h3><span>{order.no}</span> {order.name}</h3><b>{order.wantAt ? `Pickup at ${clock(order.wantAt)}` : 'As soon as possible'}</b></div>
          <ul>{order.items.map((i, k) => <li key={k}><b>{i.q}× {i.name}</b>{i.mods && <span>{i.mods}</span>}</li>)}</ul>
          <div className="c-ring-sum"><span>Card held, not charged yet</span><span>{money(order.total)}</span></div>
        </div>
        <div className="c-ring-side">
          {problem && <p className="c-offline" role="alert">{problem}</p>}
          {refusing ? (
            <>
              <h3>What should we tell {order.name}?</h3>
              {REASONS.map(([label, reason]) => <button key={label} type="button" className="c-reason" disabled={busy} onClick={() => answer('no', null, reason)}>{label}</button>)}
              <button type="button" className="c-cant" onClick={() => setRefusing(false)}>Go back</button>
            </>
          ) : (
            <>
              <h3>Ready in how long?</h3>
              <div className="c-mins" role="group" aria-label="Minutes until ready">
                {MINUTES.map((m) => <button key={m} type="button" aria-pressed={m === mins} onClick={() => setMins(m)}>{m} min</button>)}
              </div>
              <div className="c-answer">
                <button type="button" className="c-accept" disabled={busy} onClick={() => answer('making', mins)}>Accept<span>Tell {order.name} it’ll be ready at {clock(due)}</span></button>
                <button type="button" className="c-cant" disabled={busy} onClick={() => setRefusing(true)}>Can’t make it</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
