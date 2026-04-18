# Life Tracker → Supabase Setup Guide

## What changed
- `localStorage` replaced with Supabase (cross-device, persistent)
- Syncing indicator in the sidebar shows: `⟳ Syncing…` → `✓ Synced` → `✕ Sync error`
- Date bug fixed: sidebar date now uses local time (no UTC midnight-flip)
- API keys are **never hardcoded** — injected at Netlify build time via env vars

---

## Step 1 — Create the Supabase table

1. Go to [supabase.com](https://supabase.com) → your project → **SQL Editor**
2. Run this query:

```sql
create table if not exists life_tracker_state (
  id   text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

-- Allow anonymous reads and writes (since there's no auth in this app)
-- If you add Supabase Auth later, replace this with row-level security policies.
alter table life_tracker_state enable row level security;

create policy "allow all" on life_tracker_state
  for all using (true) with check (true);
```

---

## Step 2 — Get your Supabase credentials

In your Supabase project:
- **Settings → API → Project URL** → copy this as `SUPABASE_URL`
- **Settings → API → anon public key** → copy this as `SUPABASE_ANON_KEY`

---

## Step 3 — Add environment variables in Netlify

1. Go to your Netlify site → **Site configuration → Environment variables**
2. Add two variables:

| Key                  | Value                          |
|----------------------|--------------------------------|
| `SUPABASE_URL`       | `https://xxxx.supabase.co`     |
| `SUPABASE_ANON_KEY`  | `eyJhbGciOi...` (anon key)     |

---

## Step 4 — Push your files to GitHub

Your repo should contain these files:
```
life-tracker.html   ← the main app
inject-env.js       ← Netlify build script (injects env vars)
netlify.toml        ← tells Netlify to run the build script
```

Push to your private repo. Netlify will auto-deploy.

---

## Step 5 — Trigger a deploy

In Netlify: **Deploys → Trigger deploy → Deploy site**

Check the build log — you should see:
```
[inject-env] Supabase URL injected: ✓
[inject-env] Supabase Key injected: ✓
```

---

## Local development (optional)

To test locally without Netlify:

```bash
SUPABASE_URL=https://xxx.supabase.co \
SUPABASE_ANON_KEY=eyJ... \
node inject-env.js

# Open dist/index.html in your browser
open dist/index.html
```

Or temporarily hardcode values for local testing only (never commit!):
```js
// In life-tracker.html, find this line and replace for local dev:
const SUPABASE_URL  = 'https://your-project.supabase.co';   // ← dev only, revert before push
const SUPABASE_KEY  = 'your-anon-key';                       // ← dev only, revert before push
```

---

## How sync works

| Event                    | Behaviour                               |
|--------------------------|-----------------------------------------|
| Page load                | Fetches latest state from Supabase      |
| Habit toggle / entry add | Debounced 600 ms, then writes to Supabase |
| No env vars set          | Shows "⚡ Local only" — app still works in memory |
| Network error            | Shows "✕ Sync error" — data stays in memory for session |

All state lives in one row: `id = 'default'`. If you want per-user data, add Supabase Auth and replace `'default'` with the user's UUID.
