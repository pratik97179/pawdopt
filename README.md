# Pawdopt

A responsive web app for adopting dogs and cats from verified shelters. It starts in Bengaluru.

- **Adopters:** describe their home once and see pets that fit it, with the reasons. They apply with one reusable profile, book a visit, message the shelter and track each application to adoption.
- **Shelter staff:** list pets with photos, review applications, publish visit slots and mark pets adopted.
- **Fees:** paid at pickup, outside the app.

> **Status:** planning is done and the rebuild is starting. The code in `src/` is the earlier mock-data scaffold, which the build plan replaces. See [.agent/prd/PRD.md](.agent/prd/PRD.md).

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
| `npm run dev` | Builds tokens, then starts the dev server on port 3000 |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run tokens` | Generates `src/styles/tokens.css` from the design tokens |

The build plan adds `test`, `test:e2e`, `typecheck`, `db:migrate`, `db:seed`, `shelter:verify` and `jobs:emails` (TASK-2, TASK-3, TASK-50 and TASK-74). This README is expanded in TASK-89.
