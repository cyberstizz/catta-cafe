// One set of calls, two places they can go: Supabase, or this device only.
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../data/backend.js'
import { localApi } from './localApi.js'

const base = SUPABASE_URL.trim().replace(/\/(rest\/v1\/?)?$/, '')
const key = SUPABASE_PUBLISHABLE_KEY.trim()
export const isLive = Boolean(base && key)

async function post(path, body) {
  const stop = new AbortController()
  const timer = setTimeout(() => stop.abort(), 10000)
  try {
    const res = await fetch(base + path, {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: stop.signal,
    })
    const text = await res.text()
    let data = null
    try {
      data = text ? JSON.parse(text) : null
    } catch {
      // Not JSON: treated as a failed call below.
    }
    if (res.ok) return data
    // P0001 is a message our own database functions wrote for people to read.
    const err = new Error(data?.code === 'P0001' ? data.message : 'Something went wrong. Please try again.')
    err.ours = data?.code === 'P0001'
    throw err
  } catch (e) {
    if (e.ours !== undefined) throw e
    const err = new Error('No connection. Please check your internet and try again.')
    err.offline = true
    throw err
  } finally {
    clearTimeout(timer)
  }
}
const rpc = (name, args = {}) => post(`/rest/v1/rpc/cafe_${name}`, args)

const remoteApi = {
  front: () => rpc('front'),
  place: ({ name, email, when, lines }) => rpc('place', { p_name: name, p_email: email, p_when: when, p_lines: lines }),
  order: (id) => rpc('order', { p_id: id }),
  login: (code) => rpc('login', { p_code: code }),
  counter: (token) => rpc('counter', { p_token: token }),
  answer: (token, id, status, mins, reason) =>
    rpc('answer', { p_token: token, p_id: id, p_status: status, p_mins: mins ?? null, p_reason: reason ?? null }),
  set: (token, wait, paused) => rpc('set', { p_token: token, p_wait: wait, p_paused: paused }),
  stock: (token, item, out) => rpc('stock', { p_token: token, p_item: item, p_out: out }),
  email: (token, id) => post('/functions/v1/order-email', { token, id }),
}

export const api = isLive ? remoteApi : localApi
