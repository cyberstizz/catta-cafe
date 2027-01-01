# Catta Artisan Cafe website and ordering showcase

React + Vite, with an optional Supabase database. Built by E.C. Technology.

| Page | What it is |
|---|---|
| `/` | The website |
| `/order` | Customer ordering |
| `/counter` | The counter: new orders, ready, sold out, pause |
| `/demo` | Both sides on one screen, for showing the owner |

## Run it

    npm install
    npm run dev

Needs Node 20.19 or newer, or 22.12 or newer.

With `src/data/backend.js` empty, ordering works on one device only, with no
database. Fill in the two values and any phone can order from any counter.

## Database (Supabase)

Use a project of its own. Don't put this in a project that holds client data.

1. SQL Editor: run `supabase/01_setup.sql`
2. SQL Editor: run `supabase/02_menu.sql`
3. SQL Editor: run `select cafe_set_passcode('your passcode here');` (8 characters or more)
4. Paste the project URL and publishable key into `src/data/backend.js`

To clear practice orders: `delete from cafe_orders where true;`

Free Supabase projects pause after about a week without use. Open the dashboard to wake it.

## Email (optional)

Edge Function named `order-email`, code in `supabase/functions/order-email/index.ts`.
Secrets: `RESEND_API_KEY`, `EMAIL_FROM` (like `Catta demo <orders@yourdomain.com>`), `SITE_URL`.

## Where to change things

| What | File |
|---|---|
| Phone, address, hours, review, concept bar | `src/data/cafe.js` |
| Menu items and prices | `src/data/menu.js`, then `npm run menu:sql` and run `02_menu.sql` again |
| Milk, syrup and other choices, and what is taxed | `src/data/options.js`, then the same two steps |
| Photos | `public/photos/` (names are in the README.txt there) |

## Before real customers use it

This is a showcase. It still needs real card payments, tax settings confirmed by
the owner, a real AI model behind the order helper (`src/order/helper.js`), and
the demo notices removed (`showConceptBar`, the `robots` line in `index.html`,
and `DEMO_NOTE` in the email function).
