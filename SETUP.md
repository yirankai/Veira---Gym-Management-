# FloorCheck — Supabase Setup Guide

No live Supabase database is attached inside this sandbox, so apply the schema and seed to your Supabase project using one of the two methods below.

## Option A: Supabase Dashboard SQL Editor (Fastest)
1. Create a new Supabase project in the **ap-southeast-1 (Singapore)** region for low latency to Cebu.
2. Open **SQL Editor** → paste and run `supabase/migrations/0001_init_floorcheck.sql`.
3. Paste and run `supabase/seed.sql` to populate **Iron Yard Talamban**.
4. Confirm in **Storage** that the three **private** buckets exist: `member-avatars`, `payment-proofs`, `gym-assets`.

## Option B: Supabase CLI
```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
psql "$SUPABASE_DB_URL" -f supabase/seed.sql
```

## Environment Variables
Copy `.env.example` to `.env` and fill in:
- `VITE_SUPABASE_URL` — Project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — `sb_publishable_...` (safe for browser)
- `SUPABASE_SECRET_KEY` — `sb_secret_...` (**server-only**, never prefix with `VITE_`)
- `VITE_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` — run `npx web-push generate-vapid-keys`
- `VAPID_SUBJECT` — e.g. `mailto:admin@floorcheck.app`
- `PUBLIC_APP_ORIGIN` — e.g. `https://floorcheck.vercel.app` (or `http://localhost:3000` locally)

## Demo Accounts (after running `seed.sql`)
Password for all demo accounts: `FloorCheck2026!`
- Owner: `owner@ironyard.ph`
- Staff: `staff@ironyard.ph`
- Members: `paolo@demo.ph` (overdue 14d), `karla@demo.ph` (overdue 6d), `miguel@demo.ph` (unpaid / 999d), `bea@demo.ph` (grace 2d), `jomar@demo.ph` (pending_verification), `nicole@demo.ph` (paid), `kyle@demo.ph` (paid), `dana@demo.ph` (paid).
