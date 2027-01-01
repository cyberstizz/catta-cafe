// The same calls as the database, kept in this browser. Used until Supabase is
// connected, so the demo still works on one phone. Nothing leaves the device.
import { findItem, makeLine, totals } from './catalog.js'

const KEY = 'catta-demo'
const MIN = 60000
const blank = () => ({ day: new Date().toDateString(), wait: 10, paused: false, seen: 0, sold: [], orders: [] })

let memory = null
function read() {
  try {
    memory = JSON.parse(localStorage.getItem(KEY)) || memory
  } catch {
    // Storage is blocked: keep going from memory.
  }
  if (!memory || memory.day !== new Date().toDateString()) memory = blank()
  for (const o of memory.orders) {
    if (o.status === 'new' && Date.now() - o.at > 5 * MIN) {
      o.status = 'no'
      o.reason = 'nobody could get to the counter in time'
    }
  }
  return memory
}
function write(s) {
  memory = s
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    // Same as above.
  }
}
const change = async (fn) => {
  const s = read()
  const out = fn(s)
  write(s)
  return out
}
const view = (o) => ({ ...o, waited: Math.floor((Date.now() - o.at) / 1000) })
const front = (s) => ({ wait: s.wait, paused: s.paused, online: Date.now() - s.seen < 90000, sold: s.sold })
const iso = (ms) => new Date(ms).toISOString()

export const localApi = {
  front: async () => front(read()),
  place: ({ name, when, lines }) =>
    change((s) => {
      if (s.paused || Date.now() - s.seen > 90000) throw new Error('Online orders are paused right now. Please call the café.')
      const gone = lines.find((l) => s.sold.includes(l.id))
      if (gone) throw new Error(`${findItem(gone.id).name} just sold out. Please take it off your order.`)
      const items = lines.map((l) => makeLine(l.id, l.picks, l.q))
      const no = `C-${String(s.orders.length + 1).padStart(2, '0')}`
      const o = {
        id: `${Date.now()}-${no}`, no, at: Date.now(), name: name.trim() || 'Guest', items, ...totals(items),
        status: 'new', wantAt: when ? iso(Date.now() + when * MIN) : null, dueAt: null, reason: null,
      }
      s.orders.push(o)
      return view(o)
    }),
  order: async (id) => {
    const o = read().orders.find((x) => x.id === id)
    return o ? view(o) : null
  },
  login: async () => 'this-device',
  counter: () =>
    change((s) => {
      s.seen = Date.now()
      return { ...front(s), orders: s.orders.filter((o) => ['new', 'making', 'ready'].includes(o.status)).map(view), mail: [] }
    }),
  answer: (_token, id, status, mins, reason) =>
    change((s) => {
      const o = s.orders.find((x) => x.id === id)
      if (!o) return
      if (status === 'making') o.dueAt = iso(Math.max(o.wantAt ? Date.parse(o.wantAt) : 0, Date.now() + (mins || 10) * MIN))
      if (status === 'no') o.reason = reason
      o.status = status
    }),
  set: (_token, wait, paused) => change((s) => Object.assign(s, { wait, paused }) && undefined),
  stock: (_token, item, out) =>
    change((s) => {
      s.sold = s.sold.filter((x) => x !== item).concat(out ? item : [])
    }),
  email: async () => null,
}
