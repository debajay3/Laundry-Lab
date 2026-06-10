# Laundry Lab — Pickup Billing

Internal web app for pickup-based laundry billing: rate cards, pickup orders, delivery pickup entry, invoices, WhatsApp share, and PDF download.

## Stack

- Next.js (App Router) + React + Tailwind CSS
- Supabase PostgreSQL (`DATABASE_URL`)
- Email/password auth (bcrypt + iron-session cookies)
- Deploy target: Vercel

## Setup

1. Copy environment variables:

```bash
cp .env.example .env.local
```

2. Set in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — publishable key from Supabase
- `DATABASE_URL` — Postgres URI from **Project Settings → Database** (required for Drizzle/API)
- `NEXT_PUBLIC_APP_URL` — e.g. `http://localhost:3000`
- `SESSION_SECRET` — at least 32 random characters

3. Install and migrate:

```bash
npm install
npm run db:migrate
npm run db:seed
```

4. Run dev server:

```bash
npm run dev
```

### Database connection troubleshooting

- **`DATABASE_URL is not set`** when running `npm run db:setup`: CLI scripts load `.env.local` automatically (see `src/lib/db/load-env.ts`). Ensure that file exists.
- **Password with `@`**: encode as `%40` in the URI (e.g. `laundrylab@ixa` → `laundrylab%40ixa`).
- **`EHOSTUNREACH` / IPv6**: the direct host `db.*.supabase.co` may be IPv6-only. Use the **Session pooler** connection string from the Supabase dashboard (includes your project's `aws-0-<region>`).
- **`tenant/user not found`**: the pooler **region** in the URI does not match your project. Copy the full URI from Supabase; do not guess the region.

## Seed logins

| Role     | Email                      | Password      |
|----------|----------------------------|---------------|
| Admin    | admin@laundrylab.local     | Admin@123     |
| Delivery | delivery@laundrylab.local  | Delivery@123  |

## Main routes

- `/login` — sign in
- `/admin` — admin dashboard
- `/delivery` — delivery pickup list
- `/invoice/LL-000001` — public invoice (example)

## Scripts

- `npm run dev` — development
- `npm run build` — production build
- `npm run db:migrate` — apply Drizzle migrations
- `npm run db:seed` — seed users, settings, rate card

See `specifications.md` and `todo.md` for full product scope.
