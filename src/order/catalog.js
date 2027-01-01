// Turns the menu into something that can be ordered: ids, cents and choices.
import { MENU } from '../data/menu.js'
import { OPTIONS, TAX_RATE, UNTAXED_TABS } from '../data/options.js'

export const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const slug = (s) => plain(s).replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const cents = (s) => Math.round(Number(s.replace(/[^0-9.]/g, '')) * 100)

// So a ticket says "Caesar Salad", not just "Caesar".
const SUFFIX = { Espresso: ' Espresso', Sandwiches: ' Sandwich', Salads: ' Salad', Focaccia: ' Focaccia' }

const seen = new Set()

function build(item, tab, group) {
  const [first, second] = item.price.split('/').map(cents)
  const groups = []
  let name = item.name
  if (second) {
    const bottle = /, small \/ large$/.test(name)
    name = name.replace(/, small \/ large$/, '')
    const labels = bottle ? ['Small', 'Large'] : ['Medium, 12 oz', 'Large, 16 oz']
    groups.push({ label: 'Size', always: true, choices: [[labels[0], 0], [labels[1], second - first]] })
  }
  for (const key of item.options || []) groups.push(OPTIONS[key])
  if (item.iced) name = `Iced ${name}`
  if (SUFFIX[group] && name !== 'Cortadito') name += SUFFIX[group]
  let id = slug(name)
  if (seen.has(id)) id = `${id}-${slug(group)}`
  seen.add(id)
  return { id, name, info: item.info || '', cents: first, taxed: !UNTAXED_TABS.includes(tab), groups }
}

export const TABS = MENU.map((m) => ({
  tab: m.tab,
  groups: m.groups.map((g) => ({ name: g.name, items: g.items.map((i) => build(i, m.tab, g.name)) })),
}))
export const ITEMS = TABS.flatMap((t) => t.groups.flatMap((g) => g.items))
export const findItem = (id) => ITEMS.find((i) => i.id === id)

export const money = (c) => `$${(c / 100).toFixed(2)}`

// One line of an order. picks holds the chosen position in each group.
export function makeLine(id, picks = [], q = 1) {
  const item = findItem(id)
  const chosen = item.groups.map((_, k) => picks[k] || 0)
  const mods = item.groups.filter((g, k) => chosen[k] > 0 || g.always).map((g) => g.choices[chosen[item.groups.indexOf(g)]][0])
  const each = item.groups.reduce((sum, g, k) => sum + g.choices[chosen[k]][1], item.cents)
  return { key: `${id}|${chosen.join(',')}`, id, picks: chosen, q, name: item.name, mods: mods.join(', '), cents: each, taxed: item.taxed }
}

export function totals(lines) {
  const sub = lines.reduce((a, l) => a + l.cents * l.q, 0)
  const taxable = lines.reduce((a, l) => a + (l.taxed ? l.cents * l.q : 0), 0)
  const tax = Math.round(taxable * TAX_RATE)
  return { sub, tax, total: sub + tax }
}
