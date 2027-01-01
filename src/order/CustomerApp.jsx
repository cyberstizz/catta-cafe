import { useEffect, useRef, useState } from 'react'
import { CAFE } from '../data/cafe.js'
import logo from '../assets/catta-logo.png'
import { api, isLive } from './api.js'
import { TABS, findItem, makeLine, money, totals } from './catalog.js'
import { understand } from './helper.js'
import { clock, load, save, usePoll } from './shared.js'

const PACE = isLive ? 3000 : 700
const HELLO = { from: 'cafe', text: 'Hi! Tell me what you’d like and I’ll put it in your order. You can check everything before you send it.' }
const ASKS = ['Large oat latte and a chocolate pistachio croissant', 'Does the carrot cake have nuts?']

export default function CustomerApp({ embedded = false }) {
  const [screen, setScreen] = useState('menu')
  const [tab, setTab] = useState(0)
  const [itemId, setItemId] = useState(null)
  const [cart, setCart] = useState([])
  const [form, setForm] = useState({ name: '', email: '', when: 0 })
  const [messages, setMessages] = useState([HELLO])
  const [orderId, setOrderId] = useState(() =>
    embedded ? null : new URLSearchParams(window.location.search).get('o') || load('catta-order'),
  )
  const front = usePoll(api.front, isLive ? 5000 : 700)
  const order = usePoll(() => api.order(orderId), PACE, Boolean(orderId))

  // Coming back to the page: show the order if it's still going.
  const returned = useRef(false)
  useEffect(() => {
    if (returned.current || !orderId || order.data === undefined) return
    returned.current = true
    if (order.data && ['new', 'making', 'ready'].includes(order.data.status)) setScreen('track')
    else if (!order.data) save('catta-order', null)
  }, [orderId, order.data])

  const f = front.data
  const off = f ? f.paused || !f.online : front.failed > 1
  const sold = f?.sold || []
  const add = (line) =>
    setCart((c) => (c.some((x) => x.key === line.key) ? c.map((x) => (x.key === line.key ? { ...x, q: Math.min(x.q + line.q, 20) } : x)) : [...c, line]))
  const change = (key, by) => {
    const next = cart.map((x) => (x.key === key ? { ...x, q: Math.min(x.q + by, 20) } : x)).filter((x) => x.q > 0)
    setCart(next)
    if (!next.length) setScreen('menu')
  }
  const placed = (o) => {
    returned.current = true
    setOrderId(o.id)
    if (!embedded) save('catta-order', o.id)
    setCart([])
    setForm((x) => ({ ...x, when: 0 }))
    setScreen('track')
  }
  const again = () => {
    setOrderId(null)
    if (!embedded) {
      save('catta-order', null)
      window.history.replaceState(null, '', window.location.pathname)
    }
    setScreen('menu')
  }
  const count = cart.reduce((a, l) => a + l.q, 0)
  const cartButton = count > 0 && !off && (
    <button type="button" className="o-cart-bar" onClick={() => setScreen('cart')}>
      <span>See order ({count})</span>
      <span>{money(totals(cart).sub)}</span>
    </button>
  )

  return (
    <div className="o-phone">
      {CAFE.showConceptBar && <div className="o-demo">Demo by E.C. Technology. Nothing is made or charged.</div>}
      <header className="o-head">
        <a href="/" aria-label="Catta home"><img src={logo} alt="Catta Artisan Café" width="112" height="53" /></a>
        <div>
          <strong>{off ? 'Call to order' : `Pickup in about ${f?.wait ?? 10} min`}</strong>
          {CAFE.street}
        </div>
      </header>
      {screen === 'menu' && (
        <MenuScreen tab={tab} setTab={setTab} off={off} paused={f?.paused} sold={sold} onChat={() => setScreen('chat')}
          onOpen={(id) => { setItemId(id); setScreen('item') }} onAdd={(id) => add(makeLine(id))} footer={cartButton}
          order={order.data} onTrack={() => setScreen('track')} />
      )}
      {screen === 'item' && (
        <ItemScreen key={itemId} id={itemId} onBack={() => setScreen('menu')} onAdd={(l) => { add(l); setScreen('menu') }} />
      )}
      {screen === 'cart' && (
        <CartScreen cart={cart} change={change} wait={f?.wait ?? 10} form={form} setForm={setForm} off={off} onBack={() => setScreen('menu')} onPlaced={placed} />
      )}
      {screen === 'chat' && (
        <ChatScreen messages={messages} setMessages={setMessages} sold={sold} add={add} onBack={() => setScreen('menu')} footer={cartButton} />
      )}
      {screen === 'track' && order.data && order.data.id === orderId && <TrackScreen order={order.data} lost={order.failed > 1} onAgain={again} onMenu={() => setScreen('menu')} />}
      {screen === 'track' && !(order.data && order.data.id === orderId) && <div className="o-body o-pad" role="status">Getting your order…</div>}
    </div>
  )
}

function MenuScreen({ tab, setTab, off, paused, sold, onChat, onOpen, onAdd, footer, order, onTrack }) {
  const going = order && ['new', 'making', 'ready'].includes(order.status)
  return (
    <>
      {off && (
        <div className="o-off" role="status">
          <strong>{paused ? 'Online orders are paused' : 'Online orders are off right now'}</strong>
          <p>{paused ? 'The counter is catching up. You can still call and we’ll do our best.' : 'Please call and we’ll take your order over the phone.'}</p>
          <a className="btn btn-gold" href={CAFE.phoneLink}>Call {CAFE.phone}</a>
        </div>
      )}
      {going && <button type="button" className="o-going" onClick={onTrack}>Order {order.no} is on its way. See it</button>}
      {!off && <div className="o-chat-open"><button type="button" onClick={onChat}><ChatIcon /> Tell us what you want</button></div>}
      <div className="o-tabs" role="group" aria-label="Menu sections">
        {TABS.map((t, k) => <button key={t.tab} type="button" className="o-chip" aria-pressed={k === tab} onClick={() => setTab(k)}>{t.tab}</button>)}
      </div>
      <div className="o-body" key={tab}>
        {TABS[tab].groups.map((g) => (
          <section key={g.name}>
            <h2 className="o-group">{g.name}</h2>
            {g.items.map((i) => {
              const gone = sold.includes(i.id)
              const sized = i.groups.some((x) => x.label === 'Size')
              return (
                <div key={i.id} className={gone ? 'o-item o-gone' : 'o-item'}>
                  <div>
                    <h3>{i.name}</h3>
                    {i.info && <p>{i.info}</p>}
                    <b>{money(i.cents)}{sized && ' and up'}</b>
                  </div>
                  {gone && <span className="o-sold">Sold out</span>}
                  {!gone && !off && (
                    <button type="button" className="o-add" aria-label={`${i.groups.length ? 'Choose options for' : 'Add'} ${i.name}`} onClick={() => (i.groups.length ? onOpen(i.id) : onAdd(i.id))}>
                      {i.groups.length ? 'Choose' : 'Add'}
                    </button>
                  )}
                </div>
              )
            })}
          </section>
        ))}
      </div>
      {footer && <div className="o-foot">{footer}</div>}
    </>
  )
}

function ItemScreen({ id, onBack, onAdd }) {
  const item = findItem(id)
  const [picks, setPicks] = useState(() => item.groups.map(() => 0))
  const line = makeLine(id, picks)
  return (
    <>
      <div className="o-body">
        <button type="button" className="o-back" onClick={onBack}>‹ Menu</button>
        <h2 className="o-title">{item.name}</h2>
        {item.info && <p className="o-info">{item.info}</p>}
        {item.groups.map((g, k) => (
          <div key={k} className="o-options" role="group" aria-label={g.label}>
            <b>{g.label}</b>
            <div>
              {g.choices.map(([label, extra], j) => (
                <button key={label} type="button" className="o-chip o-soft" aria-pressed={picks[k] === j} onClick={() => setPicks(picks.map((p, n) => (n === k ? j : p)))}>
                  {label}{extra > 0 && ` +${money(extra).replace('.00', '')}`}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="o-foot">
        <button type="button" className="o-main o-split" onClick={() => onAdd(line)}><span>Add to order</span><span>{money(line.cents)}</span></button>
      </div>
    </>
  )
}

function CartScreen({ cart, change, wait, form, setForm, off, onBack, onPlaced }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const t = totals(cart)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const times = [[0, `In ${wait} min`], [30, clock(Date.now() + 1800000)], [60, clock(Date.now() + 3600000)]]
  const send = async () => {
    setError('')
    if (!form.name.trim()) return setError('Please add your name so we know whose order it is.')
    if (form.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return setError('That email address doesn’t look right.')
    setBusy(true)
    try {
      onPlaced(await api.place({ name: form.name, email: form.email.trim(), when: form.when, lines: cart.map(({ id, picks, q }) => ({ id, picks, q })) }))
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
    return undefined
  }
  return (
    <>
      <div className="o-body">
        <button type="button" className="o-back" onClick={onBack}>‹ Add more</button>
        <h2 className="o-title">Your order</h2>
        {cart.map((l) => (
          <div key={l.key} className="o-line">
            <div><h3>{l.name}</h3>{l.mods && <p>{l.mods}</p>}<b>{money(l.cents * l.q)}</b></div>
            <button type="button" aria-label={`One less ${l.name}`} onClick={() => change(l.key, -1)}>−</button>
            <span>{l.q}</span>
            <button type="button" aria-label={`One more ${l.name}`} onClick={() => change(l.key, 1)}>+</button>
          </div>
        ))}
        <div className="o-options o-times" role="group" aria-label="Pickup time">
          <b>Pickup</b>
          <div>
            {times.map(([m, label]) => <button key={m} type="button" className="o-chip o-soft" aria-pressed={form.when === m} onClick={() => setForm({ ...form, when: m })}>{label}</button>)}
          </div>
        </div>
        <label className="o-field">Name<input value={form.name} onChange={set('name')} maxLength={40} autoComplete="given-name" /></label>
        <label className="o-field">Email for updates (optional)<input type="email" value={form.email} onChange={set('email')} maxLength={200} autoComplete="email" /></label>
        <div className="o-card"><b>Sample card, 4242</b><span>Demo, not charged</span></div>
        <dl className="o-sums">
          <div><dt>Subtotal</dt><dd>{money(t.sub)}</dd></div>
          <div><dt>Sales tax</dt><dd>{money(t.tax)}</dd></div>
          <div className="o-total"><dt>Total</dt><dd>{money(t.total)}</dd></div>
        </dl>
        <p className="o-info">No service fees.</p>
      </div>
      <div className="o-foot">
        <p className="o-error" role="alert">{error || (off ? 'Online orders just paused. Please call the café.' : '')}</p>
        <button type="button" className="o-main" disabled={busy || off} onClick={send}>{busy ? 'Sending…' : `Send order, ${money(t.total)}`}</button>
        <p className="o-small">You’re only charged when Catta accepts.</p>
      </div>
    </>
  )
}

function ChatScreen({ messages, setMessages, sold, add, onBack, footer }) {
  const [draft, setDraft] = useState('')
  const end = useRef(null)
  useEffect(() => {
    end.current?.parentElement.scrollTo({ top: 1e6 })
  }, [messages])
  const say = (text) => {
    if (!text.trim()) return
    const r = understand(text, sold)
    let reply
    if (r.kind === 'safety') {
      reply = { from: 'cafe', text: `I can’t promise what’s safe for an allergy or a diet. Please call the café at ${CAFE.phone} and ask before you order.` }
    } else if (r.kind === 'none') {
      reply = { from: 'cafe', text: 'I didn’t catch an item from the menu. Try something like “medium latte and a croissant.”' }
    } else {
      const parts = []
      if (r.gone.length) parts.push(`Sorry, ${r.gone.join(' and ')} ${r.gone.length > 1 ? 'are' : 'is'} sold out today.`)
      if (r.lines.length) parts.push(r.lines.length > 1 ? 'Added these to your order:' : 'Added to your order:')
      reply = { from: 'cafe', text: parts.join(' '), lines: r.lines }
      r.lines.forEach(add)
    }
    setMessages([...messages, { from: 'me', text: text.trim() }, reply])
    setDraft('')
  }
  return (
    <>
      <div className="o-chat-top"><button type="button" className="o-back" onClick={onBack}>‹ Menu</button><span>Order helper, demo version</span></div>
      <div className="o-body o-chat" role="log">
        {messages.map((m, k) => (
          <div key={k} className={m.from === 'me' ? 'o-bubble o-mine' : 'o-bubble'}>
            {m.text}
            {m.lines?.map((l) => <div key={l.key} className="o-added"><span><b>{l.q > 1 && `${l.q}× `}{l.name}</b>{l.mods && <><br />{l.mods}</>}</span><b>{money(l.cents * l.q)}</b></div>)}
          </div>
        ))}
        <span ref={end} />
      </div>
      <div className="o-foot o-stack">
        {messages.length === 1 && ASKS.map((a) => <button key={a} type="button" className="o-ask" onClick={() => say(a)}>{a}</button>)}
        <form onSubmit={(e) => { e.preventDefault(); say(draft) }}>
          <input aria-label="Type your order" placeholder="Type your order" value={draft} maxLength={300} onChange={(e) => setDraft(e.target.value)} />
          <button type="submit">Send</button>
        </form>
        {footer}
      </div>
    </>
  )
}

const TRACK = {
  new: () => ['Sent to the counter', 'Waiting for Catta to accept. This usually takes a minute.', 'Sample card held, not charged'],
  making: (o) => ['We’re making it', `Ready around ${clock(o.dueAt)}. Keep this page open, it updates by itself.`, 'Sample card charged'],
  ready: () => ['Your order is ready', 'It’s at the pickup counter. Show or say your order number.', 'Sample card charged'],
  done: () => ['Thanks, enjoy', 'See you next time.', 'Sample card charged'],
  no: (o) => ['Catta can’t make this one', `Sorry, ${o.reason}. Your card was not charged.`, 'Hold released'],
}

function TrackScreen({ order, lost, onAgain, onMenu }) {
  const [head, text, pay] = TRACK[order.status](order)
  const at = { new: 0, making: 1, ready: 2, done: 2 }[order.status]
  const over = order.status === 'no' || order.status === 'done'
  return (
    <div className="o-body o-track">
      <div className="o-number">Order<strong>{order.no}</strong></div>
      <div role="status">
        <h2 className="o-title">{head}</h2>
        <p>{text}</p>
        {lost && <p className="o-error">No connection. We’ll keep trying.</p>}
      </div>
      {order.status !== 'no' && (
        <ol className="o-steps">
          {['Sent', 'Accepted', 'Ready for pickup'].map((s, k) => <li key={s} className={k <= at ? 'o-on' : ''} aria-current={k === at ? 'step' : undefined}>{s}</li>)}
        </ol>
      )}
      <dl className="o-sums o-receipt">
        {order.items.map((l, k) => <div key={k}><dt>{l.q}× {l.name}</dt><dd>{money(l.cents * l.q)}</dd></div>)}
        <div><dt>Sales tax</dt><dd>{money(order.tax)}</dd></div>
        <div className="o-total"><dt>{pay}</dt><dd>{money(order.total)}</dd></div>
      </dl>
      {over ? <button type="button" className="o-main" onClick={onAgain}>Back to the menu</button> : <button type="button" className="o-back" onClick={onMenu}>‹ Menu</button>}
      <a className="btn btn-green-line" href={CAFE.phoneLink}>Call the café</a>
    </div>
  )
}

const ChatIcon = () => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 5h16v11H10l-5 4v-4H4z" /></svg>
)
