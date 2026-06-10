# Deploying Laundry Lab Online

Recommended stack: **Vercel** (app) + **Supabase** (database). This matches the project spec.

## 1. Prepare Supabase (production)

1. Use your existing project or create a new one at [supabase.com](https://supabase.com).
2. **Database → Connect** → copy the **Session pooler** URI (port **5432** or **6543**).
3. URL-encode special characters in the password (`@` → `%40`).
4. Note your project URL and publishable key from **Project Settings → API**.

## 2. Push code to GitHub

```bash
git init   # if not already
git add .
git commit -m "Laundry Lab MVP"
git remote add origin https://github.com/YOUR_USER/laundry-lab.git
git push -u origin main
```

## 3. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repo.
2. Framework: **Next.js** (auto-detected).
3. Add **Environment Variables**:

| Variable | Value |
|----------|--------|
| `DATABASE_URL` | Supabase Session pooler URI |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` (set after first deploy, then redeploy) |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your publishable key |
| `SESSION_SECRET` | Random string, **32+ characters** |

4. Click **Deploy**.

## 4. Run migrations on production DB

From your machine (with production `DATABASE_URL`):

```bash
DATABASE_URL="postgresql://..." npm run db:migrate
DATABASE_URL="postgresql://..." npm run db:seed
```

Or add a one-off script in CI / run locally pointing at production URI.

**Important:** Change default seed passwords after first login in production.

## 5. Update app URL

After Vercel gives you a URL (e.g. `https://laundry-lab.vercel.app`):

1. Set `NEXT_PUBLIC_APP_URL` to that URL in Vercel env vars.
2. **Redeploy** so invoice links and WhatsApp messages use the correct domain.

## 6. Custom domain (optional)

Vercel → Project → **Settings → Domains** → add e.g. `app.laundrylab.com`.

Update `NEXT_PUBLIC_APP_URL` to match and redeploy.

## 7. Using the app on phones

- **Admin:** `https://your-domain.com/login` → admin account
- **Delivery:** same login URL → delivery account
- Add to home screen (Safari/Chrome “Add to Home Screen”) for an app-like experience.

## 8. Checklist before go-live

- [ ] Production `DATABASE_URL` uses pooler (not direct IPv6 host if that failed locally)
- [ ] `SESSION_SECRET` is unique and long
- [ ] Seed passwords changed
- [ ] Business settings filled in (`/admin/settings`)
- [ ] Rate card configured
- [ ] Test: delivery walk-in → invoice → public link → WhatsApp share

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Login fails | Check `DATABASE_URL`, run migrations/seed |
| Invoice link wrong | Set `NEXT_PUBLIC_APP_URL` and redeploy |
| DB connection errors | Use Transaction pooler (6543) on Vercel; keep `prepare: false` |
| Session not persisting | Ensure `SESSION_SECRET` is set; use HTTPS in production |

## Cost (typical MVP)

- **Vercel:** Free tier is enough for internal use
- **Supabase:** Free tier for small team + low order volume
