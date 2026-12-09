# Pawdopt

A responsive web app for adopting dogs and cats from verified shelters. It starts in Bengaluru.

- **Adopters:** describe their home once and see pets that fit it, with the reasons. They apply with one reusable profile, book a visit, message the shelter and track each application to adoption.
- **Shelter staff:** list pets with photos, review applications, publish visit slots and mark pets adopted.
- **Fees:** paid at pickup, outside the app.

> **Status:** planning is done and the rebuild is starting. The code in `src/` is an empty app shell and layer skeleton that the build plan fills in. See [.agent/prd/PRD.md](.agent/prd/PRD.md).

## Docs

| File | What it is |
|---|---|
| [.agent/prd/PRD.md](.agent/prd/PRD.md) | Product requirements: flows, design system, architecture, data model, milestones |
| [.agent/prd/SUMMARY.md](.agent/prd/SUMMARY.md) | One-page overview |
| [.agent/prd/PREREQUISITES.md](.agent/prd/PREREQUISITES.md) | Accounts and setup the build needs, and how each is checked |
| [.agent/tasks.json](.agent/tasks.json) | Build plan: 90 tasks in priority order; specs in `.agent/tasks/` |
| [design/directions/index.html](design/directions/index.html) | Locked visual prototype (Discover and Pet profile) |

## Stack

- **App:** Next.js 15 (App Router, `src/` layout), React 19, TypeScript, CSS Modules with generated design tokens.
- **Data:** Postgres on Neon with Drizzle ORM.
- **Services:** Auth.js (Google and email magic link), Resend for email, Mapbox GL for maps.
- **Tests:** Vitest, Playwright and axe-core.

The app is layered: `domain` → `application` (use cases, ports) → `infrastructure` (adapters), and the UI reaches adapters only through `composition`. See PRD §4.

## Getting started

Requires Node 22 or later.

```bash
npm install
```

Create `.env.local` with the variables below. Never commit real values; `.env*` is git-ignored.

| Variable | Where it comes from |
|---|---|
| `DATABASE_URL`, `TEST_DATABASE_URL` | Neon project: main branch and a `test` branch |
| `AUTH_SECRET` | `npx auth secret` |
| `AUTH_URL` | `http://localhost:3000` |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google Cloud OAuth web client, redirect `http://localhost:3000/api/auth/callback/google` |
| `RESEND_API_KEY`, `EMAIL_FROM` | Resend API key and sender |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Mapbox public token restricted to `http://localhost:3000` |
| `STORAGE_DRIVER`, `UPLOAD_DIR` | `local`, `public/uploads` |
| `MAIL_DRIVER` | Optional: `resend`, `console` or `capture` (tests) |

Run the dev server from the repo root (the folder that holds `package.json` and `src/`):

```bash
npm run dev
```

Open http://localhost:3000.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Starts the dev server on port 3000 |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Vitest unit tests (`src/vitest.config.ts`) |
| `npm run test:e2e` | Playwright tests (`src/playwright.config.ts`); run `npx playwright install chromium` once |

The `tokens`, `db:*` and `shelter:verify` scripts are declared but their code arrives with TASK-3, TASK-4 and TASK-50; `jobs:emails` is added by TASK-74. This README is expanded in TASK-89.
