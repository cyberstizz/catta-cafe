// Emails the customer when their order is accepted, ready or declined.
// Secrets it needs: RESEND_API_KEY, EMAIL_FROM, SITE_URL
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const DEMO_NOTE = 'This is a demo by E.C. Technology. No food was made and no card was charged.'

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })
const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const money = (c: number) => `$${(c / 100).toFixed(2)}`
const clock = (t: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(new Date(t))

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS })
  try {
    const { token, id } = await req.json()

    // The database checks that this came from a signed-in counter, and hands each email out once.
    const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/cafe_email`, {
      method: 'POST',
      headers: { apikey: req.headers.get('apikey') ?? '', 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: token, p_id: id }),
    })
    if (!res.ok) return reply(403, { error: 'Not allowed' })
    const order = await res.json()
    if (!order) return reply(200, { sent: false })

    const words: Record<string, [string, string]> = {
      making: [`Order ${order.no}: ready around ${order.dueAt ? clock(order.dueAt) : 'soon'}`, 'Catta accepted your order and we’re making it now.'],
      ready: [`Order ${order.no} is ready for pickup`, 'Your order is at the pickup counter. Show or say your order number.'],
      no: [`Catta can’t make order ${order.no}`, `Sorry, ${order.reason}. Your card was not charged.`],
    }
    const [subject, text] = words[order.status]
    const link = `${(Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '')}/order?o=${order.id}`
    const rows = order.items
      .map((i: { q: number; name: string; mods: string; cents: number }) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #ddd3bb">${i.q}&times; <b>${safe(i.name)}</b>${i.mods ? `<br>${safe(i.mods)}` : ''}</td><td align="right" valign="top" style="padding:8px 0;border-bottom:1px solid #ddd3bb">${money(i.cents * i.q)}</td></tr>`)
      .join('')
    const html = `<div style="background:#f5f1ed;padding:24px 12px;font-family:Montserrat,Arial,sans-serif;color:#2a2b1c;font-size:16px;line-height:1.5">
<table role="presentation" width="100%" style="max-width:480px;margin:0 auto;background:#ffffff;border-collapse:collapse">
<tr><td style="background:#40521f;border-bottom:8px solid #5b3324;color:#f4c95c;padding:18px 24px;font-size:22px;font-weight:bold">Catta Artisan Caf&eacute;</td></tr>
<tr><td style="padding:24px"><h1 style="margin:0 0 8px;font-size:22px;color:#40521f">${safe(subject)}</h1><p style="margin:0 0 16px">Hi ${safe(order.name)}, ${safe(text)}</p>
<table role="presentation" width="100%" style="border-collapse:collapse;font-size:15px">${rows}<tr><td style="padding:10px 0"><b>Total</b></td><td align="right"><b>${money(order.total)}</b></td></tr></table>
<p style="margin:16px 0"><a href="${link}" style="display:inline-block;background:#40521f;color:#f5f1ed;padding:13px 22px;text-decoration:none;font-weight:bold;border-radius:4px">See your order</a></p>
<p style="margin:0;font-size:14px;color:#55563f">69-40 Myrtle Avenue, Glendale, NY 11385<br>(347) 987-3040</p></td></tr>
<tr><td style="padding:14px 24px;font-size:13px;color:#55563f;border-top:1px solid #ddd3bb">${DEMO_NOTE}</td></tr></table></div>`

    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: Deno.env.get('EMAIL_FROM'), to: [order.email], subject, html, text: `${text}\n\n${link}\n\n${DEMO_NOTE}` }),
    })
    if (!sent.ok) {
      console.error('Resend said no:', sent.status, await sent.text())
      return reply(502, { error: 'Email was not sent' })
    }
    return reply(200, { sent: true })
  } catch (e) {
    console.error(e)
    return reply(400, { error: 'Bad request' })
  }
})
