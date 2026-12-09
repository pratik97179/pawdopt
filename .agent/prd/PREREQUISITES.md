# Prerequisites

| ID | Item | Why needed | Tier | Owner | How to verify | Status | Approved |
|----|------|------------|------|-------|---------------|--------|----------|
| P-1 | Node >= 22, npm, dev server `npm run dev` on port 3000 (run beside `src/`, where package.json is) | Runtime for Next.js 15 + agent-browser | required | agent | `node -v` prints v22+; `curl -sf localhost:3000` after `npm run dev` (set up by TASK-1) | planned | 2026-12-09 |
| P-2 | `DATABASE_URL` + `TEST_DATABASE_URL` (Neon, two branches) in `.env.local` | All persistence; tests run against the test branch | required | user | `node scripts/check-db.mjs` runs `select 1` on both URLs through `@neondatabase/serverless` (HTTPS/WebSocket on 443; raw psql on 5432 stalled from the local shell) | provided | 2026-12-09 |
| P-3 | Drizzle migrations + seed (`npm run db:migrate`, `npm run db:seed`) | Schema + demo shelters, pets, photos | required | agent | `npm run db:migrate && npm run db:seed` exit 0 (set up by TASK-3) | planned | 2026-12-09 |
| P-4 | `AUTH_SECRET` in `.env.local` | Auth.js session encryption | required | agent | non-placeholder value present; generated locally by TASK-2 via `npx auth secret`, never printed | planned | 2026-12-09 |
| P-5 | Google OAuth client: `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, redirect `http://localhost:3000/api/auth/callback/google` | Google sign-in (FLOW-1) | required | user | values not `TODO_FILL_MANUALLY`; `/api/auth/signin/google` redirects to accounts.google.com without `invalid_client` | provided | 2026-12-09 |
| P-6 | Resend: `RESEND_API_KEY`, `EMAIL_FROM` | Magic-link sign-in + notification email | required | user | `GET https://api.resend.com/domains` returns 401 `restricted_api_key` (send-only key is valid; anything else fails). Sender `onboarding@resend.dev` delivers only to the account owner's address | provided | 2026-12-09 |
| P-7 | Mapbox public token `NEXT_PUBLIC_MAPBOX_TOKEN` (URL-restricted to localhost) | Map screen (FLOW-8) | required | user | `curl -s "https://api.mapbox.com/styles/v1/mapbox/light-v11?access_token=$NEXT_PUBLIC_MAPBOX_TOKEN"` returns 200 | provided | 2026-12-09 |
| P-8 | Test users per role: adopter (complete profile), adopter (new), shelter staff (verified shelter), shelter staff (pending shelter) | Smoke + e2e for every flow | required | agent | created by `npm run db:seed`; sign-in via test-only magic-link capture (set up by TASK-3) | planned | 2026-12-09 |
| P-9 | Captured-mail adapter for tests (`MAIL_DRIVER=capture`) | e2e reads magic links without real email | required | agent | Playwright helper reads last link for an address (set up by TASK-10) | planned | 2026-12-09 |
| P-10 | Playwright + Chromium, vitest, agent-browser in sandbox | Unit, e2e, smoke tests | required | agent | `npm run test:e2e -- --list` and `npm test` succeed (set up by TASK-2) | planned | 2026-12-09 |
| P-11 | Seed photos (Unsplash stand-ins in `design/directions/img/`) | Pet imagery until shelters upload real photos | optional | agent | files copied to `public/seed/` by seed script (set up by TASK-3) | planned | 2026-12-09 |
| P-12 | Brand assets (logo, colours, type) | UI | optional | agent | default: logo + tokens from locked prototype `design/directions/index.html`; system font stack (set up by TASK-4) | planned | 2026-12-09 |
| P-13 | Legal text (terms, privacy, adoption agreement) | Footer links, application consent | optional | user | default: plain-language placeholder pages marked for legal review | approved-gap | 2026-12-09 |
| P-14 | Apple Developer account (Sign in with Apple) | Apple sign-in | optional | user | deferred to Backlog | approved-gap | 2026-12-09 |

## Gaps
- P-13: no legal text yet; placeholder Terms, Privacy and Adoption agreement pages ship, flagged for legal review before launch.
- P-14: Apple sign-in deferred; Apple button hidden until provided.
