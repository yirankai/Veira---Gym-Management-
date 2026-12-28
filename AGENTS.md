# Veira — Agent Instructions

## Completion Workflow
Whenever you finish a feature or make any change in this repository:
1. Run `npm run typecheck && npm run build` to verify TypeScript, client, SSR, and Nitro builds pass.
2. Run `npm test` when changing shared logic, server helpers, SQL constraints, or Three.js loading behavior.
3. Commit the changes with a clear message and push directly to `origin/main`.

## Repo Layout
- `src/` — TanStack Start production app (routes, components, features, lib, server, styles)
- `preview/floorcheck-preview.html` — Standalone approved mobile-first UI preview
- `public/` — PWA manifest, service worker (`sw.js`), and icons
- `supabase/` — Setup guide, migrations, and seed data
- `tests/` — Node test runner suite (`tests/*.test.ts`)
- Dotfiles: `.gitignore`, `.env.example` (never commit `node_modules/`, `.output/`, or `.env`)
