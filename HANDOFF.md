# Veira — Project Handoff

This repository contains:
1. **Production App (`src/`, `public/`, `supabase/`, `tests/`):** React 19 + TanStack Start + Vite 8 + Tailwind CSS v4 + HeroUI v3 + Three.js + Supabase PWA.
2. **Latest Interactive Preview (`preview/floorcheck-preview.html`):** Standalone mobile-first (`390px`) UI preview representing the latest approved look, flows, and features before final porting into `src/`.

## Stack & Commands

- **Runtime:** Node 22+, React 19, TanStack Start / Router / Query / Table, Nitro, Vite 8
- **UI:** Tailwind CSS v4 (`@import "tailwindcss";` before `@import "@heroui/styles";`), HeroUI v3 (`@heroui/react`), `lucide-react`
- **3D:** Vanilla Three.js (`0.175.0`) loaded inside `useEffect`
- **Backend:** Supabase (`supabase/SETUP.md`, `supabase/migrations/`, `supabase/seed.sql`)

```bash
npm install
npm run typecheck   # tsc --noEmit
npm test            # node --import tsx --test tests/*.test.ts
npm run build       # vite build (client, SSR, Nitro)
npm start           # node .output/server/index.mjs
```

## Already Implemented in `src/`

- Veira split-miter bronze V monogram (`src/components/VeiraLogo.tsx`) and editorial curtain-lift launch screen (`src/components/VeiraLoader.tsx`)
- Permanent printed entrance QR sticker (`p1.*`) + 4-digit Daily PIN + midnight `Asia/Manila` expiry (`src/lib/standing.ts`, `src/server/qr-token.server.ts`, `src/routes/desk/$gymSlug.qr.tsx`, `src/routes/member/scan.tsx`)
- Four-state payment standing (`paid`, `grace`, `pending_verification`, `overdue`) and plain-English audit action mapping (`src/routes/owner/index.tsx`)
- Removed all "zero GPS" copy across `src/` routes and `src/components/PrivacyNoticeModal.tsx`

## Latest Preview Features to Port from `preview/floorcheck-preview.html` into `src/`

- Warm orange gradient **Light** mode (`html.aluminium`) and Graphite **Dark** mode
- Always-visible interactive Three.js 3D floor view (drag-to-orbit, zoom, `Iso`/`Top`/`Low`/`Reset` presets) without a `List`/`3D` toggle
- Expanded Member **Live Pass** tab and **Member Registration** flow (`+ Register`)
- **Digital Member Logbook** (`Log` tab): Registered / Inside / Outside KPIs, search, filters, offline queue sync, CSV export
- Interactive 6-step game-style **spotlight walkthrough** (`?` button)
- **Owner Gym Profile & Dashboard**: customizable **Owner Name** (`Good day, <name>` header), Gym Name synced to top bar (`Veira · <gym name>`), rates, GCash payout card, grace days
- **Pending** text, KPI totals, glow accents, and status dots styled in **yellow** (`#FACC15` dark mode, `#CA8A04` light mode)

## Going Live

1. Follow `supabase/SETUP.md` to run `supabase/migrations/0001_init_floorcheck.sql` and `supabase/seed.sql`.
2. Fill in `.env` from `.env.example` (including Supabase URL/keys and VAPID keys for web push).
3. Connect this GitHub repo to Vercel (`vercel.json` is preconfigured for `tanstack-start`).
4. Note: `package.json` `"name"` is still `"floorcheck"`—rename to `"veira"` if desired.
