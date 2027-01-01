// Writes supabase/02_menu.sql from src/data/menu.js.  Run: npm run menu:sql
import { writeFileSync } from 'node:fs'
import { ITEMS } from '../src/order/catalog.js'
import { TAX_RATE } from '../src/data/options.js'

const q = (s) => `'${String(s).replace(/'/g, "''")}'`
const rows = ITEMS.map((i) => `  (${q(i.id)}, ${q(i.name)}, ${i.cents}, ${i.taxed}, ${q(JSON.stringify(i.groups))}::jsonb)`)

writeFileSync(
  new URL('../supabase/02_menu.sql', import.meta.url),
  `-- Made by "npm run menu:sql" from src/data/menu.js. Safe to run again.
begin;
delete from public.cafe_menu;
insert into public.cafe_menu (id, name, cents, taxed, groups) values
${rows.join(',\n')};
update public.cafe_settings set tax_rate = ${TAX_RATE} where id = 1;
commit;
`,
)
console.log(`supabase/02_menu.sql: ${rows.length} items`)
