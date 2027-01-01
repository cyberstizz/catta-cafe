// The order helper: finds menu items and choices in a typed sentence.
// It only fills the order. A real AI model can replace understand() later.
import { ITEMS, makeLine, plain } from './catalog.js'

const SAFETY = /\b(nuts?|peanuts?(?! butter)|allerg\w*|gluten|celiac|dairy|lactose|vegan(?! carrot)|shellfish|sesame|safe)\b/
const NICKNAMES = {
  'catta-breakfast-plate': ['breakfast plate'],
  'smoked-bacon-egg-and-cheese-croissant': ['bacon egg and cheese', 'bacon egg cheese'],
  'challah-french-toast': ['french toast'],
  'avocado-tartine': ['avocado toast', 'avocado'],
  'regular-or-decaf-coffee': ['decaf coffee', 'regular coffee', 'hot coffee', 'coffee', 'decaf'],
  'iced-regular-or-decaf-coffee': ['iced coffee', 'iced decaf'],
  'hibiscus-flor-de-jamaica': ['hibiscus', 'jamaica'],
  'fresh-squeezed-orange-juice': ['orange juice', 'oj'],
  'greek-yogurt-granola-and-berries': ['yogurt'],
  'organic-rishi-tea': ['hot tea', 'peppermint tea', 'chamomile', 'earl grey', 'english breakfast', 'green tea'],
  'orange-olive-oil-pistachio-loaf': ['olive oil loaf', 'pistachio loaf'],
  'banana-chocolate-walnut-loaf': ['banana loaf', 'banana bread'],
  'roasted-chicken-sandwich': ['chicken sandwich'],
  'tuna-and-dill-salad-sandwich': ['tuna sandwich', 'tuna'],
  'smoked-salmon-and-whipped-mascarpone-sandwich': ['salmon sandwich', 'smoked salmon'],
  'mortadella-and-pistachio-pesto-sandwich': ['mortadella sandwich', 'mortadella'],
  'soup-of-the-day': ['soup'],
  'quiche-of-the-day': ['quiche'],
}
const NUMBERS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 }
const tidy = (s) => ` ${plain(s).replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim()} `

const NAMES = ITEMS.flatMap((item) =>
  [item.name.replace(/, .*$/, ''), item.name, ...(NICKNAMES[item.id] || [])].map((n) => ({ item, words: tidy(n).trim() })),
).sort((a, b) => b.words.length - a.words.length)

function choose(item, text) {
  return item.groups.map((g) => {
    let best = 0
    let size = 0
    g.choices.forEach(([label], k) => {
      const word = tidy(label.replace(/,.*$/, '')).trim()
      if (word.length > size && new RegExp(`\\b${word}\\b`).test(text)) {
        best = k
        size = word.length
      }
    })
    return best
  })
}

export function understand(text, sold = []) {
  if (SAFETY.test(plain(text))) return { kind: 'safety' }
  let left = tidy(text)
  const hits = []
  for (const { item, words } of NAMES) {
    const re = new RegExp(`(?: (a|an|one|two|three|four|five|six|\\d{1,2}))?((?: (?!and |a |two |three )[a-z]+){0,3}?) ${words}(?:s|es)? `)
    const m = re.exec(left)
    if (!m) continue
    hits.push({ item, at: m.index, end: m.index + m[0].length, q: Math.min(Number(m[1]) || NUMBERS[m[1]] || 1, 20) })
    left = `${left.slice(0, m.index)} ${'#'.repeat(Math.max(m[0].length - 2, 0))} ${left.slice(m.index + m[0].length)}`
  }
  hits.sort((a, b) => a.at - b.at)
  const full = tidy(text)
  const lines = []
  const gone = []
  hits.forEach((h, k) => {
    // Words that belong to this item: from the end of the last one to the start of the next.
    const near = full.slice(k ? hits[k - 1].end - 1 : 0, hits[k + 1] ? hits[k + 1].at + 1 : undefined)
    if (sold.includes(h.item.id)) gone.push(h.item.name)
    else lines.push(makeLine(h.item.id, choose(h.item, near), h.q))
  })
  return { kind: lines.length || gone.length ? 'items' : 'none', lines, gone }
}
