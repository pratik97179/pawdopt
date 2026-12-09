# Pawdopt — Summary

Pawdopt is a responsive, adaptive web app for adopting dogs and cats from verified shelters in Bengaluru. Adopters describe their home once and get explained matches. They apply with one reusable profile, book a visit, message the shelter and track each application to adoption. Shelter staff list pets and run applications through a review pipeline. Fees are paid at pickup, outside the app. The existing scaffold is being rebuilt with a full rebrand; the visual reference is `design/directions/index.html` (locked).

## Main features
- Sign in with Google or an email magic link, then choose a role: adopter or shelter staff. Admin is modelled in the permissions but has no UI yet.
- Discover: a sentence filter ("I live in a flat with kids, and I'm out a few hours"), a live match count, a match deck with fit reasons, and "Also a good fit". Plus `/pets` browse with filters, sort and pagination.
- Pet profile with gallery, fit reasons, needs meters, a shelter block and the apply panel. Shortlist with a dock, and compare for 2–4 pets.
- A 3-step adopter profile, a short application form, application tracking and withdraw.
- Visit slots and booking with capacity safety; reschedule, cancel and `.ics` download.
- Messaging per application, polled every 10 seconds, with read receipts. In-app notifications plus email, controlled by user preferences.
- Shelters register as pending and are verified with `npm run shelter:verify -- <slug>`. Shelter staff list pets with photos, review applications (pipeline, approve or decline, mark adopted) and publish visit slots.
- A shelters directory with a Mapbox map, shelter pages, settings and account deletion.

## Key flows
FLOW-1 sign in + role; FLOW-2 Discover/match; FLOW-3 profile, shortlist, compare; FLOW-4 adopter profile, apply, track; FLOW-5 book a visit; FLOW-6 messages + notifications; FLOW-7 shelter onboarding + listing; FLOW-8 review, slots, adopted; FLOW-9 shelters + map; FLOW-10 settings

## Key requirements
- **Stack:**
  - Next.js 15 App Router, React 19, TypeScript strict, CSS Modules plus generated tokens.
  - Postgres on Neon through Drizzle and `@neondatabase/serverless`. Use WebSocket on port 443, because raw port 5432 stalls locally.
  - Auth.js v5 for sign-in, Resend for email, Mapbox GL for maps, `sharp` for images.
- **Architecture:** layered ports and adapters.
  - `domain` → `application` (use cases, ports) → `infrastructure`; `ui`/`app` reach adapters only through `composition`.
  - ESLint enforces the boundaries.
  - Permissions use `can(actor, permission, resource)` against a role → permission map. Adding admin later only adds entries and use cases.
- **Design system v2 (PRD §7):**
  - Three tiers of tokens, own line icons, asymmetric 12-column layouts.
  - No walls of boxed cards; at most one even grid per page.
  - Adaptive navigation: TopNav on wide screens, TabBar plus fixed action bars on compact.
  - WCAG 2.2 AA; reduced motion respected.
- **Conventions (PRD §5):**
  - `Result`/`DomainError` envelope, UUIDs, `timestamptz` shown in Asia/Kolkata, integer INR, cursor pagination.
  - Server Actions for mutations, files kept to 200–300 lines.
- **Testing:**
  - Every slice ships Vitest unit tests, a Playwright happy path with an axe check, and an agent-browser smoke test with screenshots in `.agent/screenshots/`.
  - Tests use `MAIL_DRIVER=capture` and `/api/test/mail`; never real email.
- **Layout:** Next.js `src/` layout; tests via `npm test` and `npm run test:e2e` (configs in `src/`).
- **Secrets:** they live only in `.env.local` and are never printed, logged or committed. Legal pages are placeholders until reviewed (P-13).
