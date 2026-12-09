# Pawdopt — Product Requirements Document

Version 1.0, 2026-12-09. Status: draft for approval

## 1. Overview

Pawdopt is a responsive, adaptive web app that connects people who want to adopt a dog or cat with verified local shelters.

- **Adopters** describe their home once, see pets that fit it, shortlist and compare, fill in one reusable adopter profile, apply in about a minute, book a visit, message the shelter, and track every application to adoption.
- **Shelter staff** register a shelter, get verified, list pets with photos and fit attributes, review applications through a status pipeline, publish visit slots, message adopters and mark pets adopted.
- Adoption fees are shown in the app and paid at pickup, off-app.

Project type: **feature on existing product → full-stack rebuild**. The current Next.js 15 scaffold (mock data, old "doodly" design) is replaced, not extended. Old screens, `design/system/`, `DESIGN.md` and `src/data/pets.ts` are superseded (§21).

### Objectives
1. Cut time-to-adoption by matching on home fit, not on scrolling.
2. Remove repeated paperwork: one adopter profile reused for every application.
3. Give shelters one place for listings, applications, visits and messages.
4. Look and feel premium: the locked prototype `design/directions/index.html` is the visual reference.
5. Stay extensible: adding an admin role, a payment provider or S3 storage adds code; it does not rewrite existing use cases.

### Success criteria (testable at launch)
- An adopter can go from first visit to a submitted application in ≤ 5 minutes on mobile (Playwright walkthrough under 60 s of scripted steps).
- A shelter can list a pet with photos in ≤ 3 minutes.
- Every page passes axe-core with zero serious/critical violations.
- Lighthouse (mobile) on Discover and Pet profile: Performance ≥ 85, Accessibility ≥ 95.
- Domain + application layers: unit coverage ≥ 90 % lines.
- No layer-boundary lint violation (§6.3).

## 2. Target audience & roles

| Role | Who | Can |
|---|---|---|
| `guest` | Not signed in | Browse Discover, pets, pet profiles, shelters, map |
| `adopter` | Person adopting | Everything guest can + shortlist, adopter profile, apply, book visits, message, notifications, settings |
| `shelter_staff` | Member of a shelter | Manage their shelter's profile, pets, applications, visit slots, messages. Membership role `owner` can invite staff (Backlog: invites; v1 = owner only) |
| `admin` | Platform operator | Defined in the role enum and permission map with no UI in v1. Verification is done by CLI script calling the same use case a future admin console will call |

A user has exactly one platform role. Shelter staff belong to one shelter through `shelter_members`.

## 3. Competitive landscape

| Product | What it does | Gap Pawdopt fills |
|---|---|---|
| [HUFT Adopt Joy directory](https://www.tribuneindia.com/news/business/heads-up-for-tails-huft-launches-adopt-joy-directory-to-help-pets-in-need-across-india-find-homes) | Directory of 100+ partner shelters' pets (launched 2025) | Directory only; no home-fit matching, reusable application, or tracked status |
| [Petdom](https://yourstory.com/2016/04/petdom) | Listings from NGOs and individuals, dog-focused | Listings from individuals (unverified); no shelter workflow |
| Shelter Instagram / WhatsApp | Where most Indian adoptions start today | No search, no structured application, no tracking |
| Petfinder / Adopt-a-Pet (US) | Large listing platforms | Not in India; per-shelter external application forms |

Differentiators in scope: sentence-based home-fit matching with stated reasons, one reusable adopter profile, a tracked application with visit booking and messages in one place, verified shelters only, and a shelter-side pipeline.

## 4. Tech stack & architecture

| Concern | Choice |
|---|---|
| Framework | Next.js 15 App Router, React 19, TypeScript strict |
| Styling | CSS Modules + CSS custom properties generated from `tokens.json` (no Tailwind) |
| DB | Postgres on Neon; Drizzle ORM + drizzle-kit migrations; driver `@neondatabase/serverless` (WebSocket `Pool`, port 443; supports transactions) |
| Auth | Auth.js v5 (`next-auth@5`), Drizzle adapter, database sessions; providers: Google, Resend (magic link) |
| Email | Resend through a `Mailer` port; drivers `resend`, `console` (dev without key), `capture` (tests) |
| Files | `FileStorage` port; `local` driver writes to `public/uploads/` (v1). S3/R2 driver = Backlog |
| Images | `sharp` resizes uploads to 1600 / 800 / 320 px WebP; `next/image` for display |
| Maps | Mapbox GL JS, custom warm style, HTML markers |
| Validation | zod (input DTOs at the application boundary) |
| Tests | Vitest + Testing Library (unit/component), Playwright (e2e), axe-core (a11y), agent-browser (smoke) |
| Lint/format | ESLint (next config + boundary rules), Prettier |
| Runtime | Node ≥ 22; Next.js `src/` layout: code in `src/`; `npm run dev` on port 3000 from the folder holding `package.json` |

### 4.1 Layered architecture (Ports & Adapters)

```
ui (app/ routes, components)  ──calls──▶  application (use cases, ports)  ──uses──▶  domain (entities, rules)
                                               ▲
infrastructure (Drizzle repos, Auth.js, Resend, storage, Mapbox) ──implements ports──┘
composition (container) ── wires adapters into use cases; the only place that imports infrastructure for ui
```

Dependency rule: arrows point inward only. `domain` imports nothing outside itself. `application` imports `domain` only. `infrastructure` imports `application` ports + `domain`. `ui` imports `application` types and `composition`, never `infrastructure`.

### 4.2 Folder structure (canonical)

```
src/
  domain/                       pure TS, no framework imports
    shared/                     Result, DomainError, Id, Money, Clock-free helpers
    user/ pet/ shelter/ adopter/ application/ visit/ messaging/ notification/ matching/ geo/
  application/
    ports/                      repository + service interfaces (one file per port)
    auth/                       Actor type, permission map, policy helpers
    use-cases/<area>/<VerbNoun>.ts   one use case per file, + <VerbNoun>.test.ts
    dto/                        zod input schemas
  infrastructure/
    db/schema/                  Drizzle tables, one file per aggregate
    db/client.ts  db/migrations/  db/seed/
    repositories/               Drizzle<Thing>Repository.ts
    auth/                       auth.ts (Auth.js config), session → Actor mapping
    mail/                       ResendMailer, ConsoleMailer, CaptureMailer, templates/
    storage/                    LocalFileStorage
    events/                     InProcessEventBus
  composition/
    container.ts                builds use cases with adapters (factory per request)
    actions.ts                  helper: wrap a use case as a server action with auth + ActionResult
  ui/
    design-system/
      tokens/tokens.json        3-tier tokens (source of truth)
      icons/                    Icon.tsx + one path file per icon group
      primitives/               Button, IconButton, Pill, Avatar, TextField, InlineSelect, Switch, ...
      patterns/                 SentenceFilter, MatchDeck, ShortlistDock, StatusTrack, Gallery, ...
      layout/                   TopNav, TabBar, PageGrid, StickyPanel, MobileActionBar, Sheet
    features/<area>/            feature components that compose patterns with data
  app/                          Next routes only: page.tsx / layout.tsx / actions.ts (thin)
  styles/                       tokens.css (generated), globals.css
tests/
  e2e/                          Playwright specs + fixtures (sign-in helper, mail reader)
  support/                      in-memory adapters for unit tests
scripts/                        build-tokens.mjs, shelter-verify.mjs, check-db.mjs
```

Files stay 200–300 lines max (AGENTS.md); split by responsibility when larger.

### 4.3 Design patterns used (and where)

| Pattern | Where | Why |
|---|---|---|
| Ports & Adapters / Repository | `application/ports`, `infrastructure/repositories` | Swap Neon, storage, mail without touching use cases; in-memory adapters for unit tests |
| Use case (Command/Query) | `application/use-cases` | One entry point per user action; holds authorization + orchestration |
| Factory / Composition root | `composition/container.ts` | Single place that picks adapters from env (`MAIL_DRIVER`, `STORAGE_DRIVER`) |
| Strategy | Mailer drivers, FileStorage drivers, matching rules | Runtime-selectable behaviour behind one interface |
| State machine | `domain/application/ApplicationStatus.ts` | Legal status transitions in one table (§9.3) |
| Policy / RBAC | `application/auth/permissions.ts` + `policies.ts` | `can(actor, permission, resource)`; new role = new map entry |
| Domain events + Observer | `domain/*/events.ts`, `InProcessEventBus`, notification handlers | Use cases emit `ApplicationSubmitted` etc.; notifications subscribe. New channels (push) add a handler |
| Result type | `domain/shared/Result.ts` | No thrown errors across layers; uniform error envelope (§5.2) |
| Specification | `domain/matching/` | Hard fit constraints as composable predicates; scoring separate |

## 5. Conventions (canonical — other sections reference, never redefine)

### 5.1 Naming & paths
- Files: components `PascalCase.tsx` + `PascalCase.module.css`; use cases `VerbNoun.ts` (`SubmitApplication.ts`); ports `ThingRepository.ts`; tests beside the file as `*.test.ts(x)`; e2e `tests/e2e/flow-<n>-<slug>.spec.ts`.
- DB: tables and columns `snake_case`, plural tables; TS fields `camelCase` (Drizzle maps).
- Routes: lowercase kebab, nouns (`/shelter/applications/[id]`).
- CSS: tokens only (`var(--color-text-primary)`); no raw hex, px spacing or ad-hoc radii in components. Only borders and shadows may use px.

### 5.2 Errors
```ts
type DomainErrorCode = 'UNAUTHENTICATED' | 'FORBIDDEN' | 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT' | 'RATE_LIMITED';
type DomainError = { code: DomainErrorCode; message: string; fieldErrors?: Record<string, string> };
type Result<T> = { ok: true; value: T } | { ok: false; error: DomainError };
type ActionResult<T> = { ok: true; data: T } | { ok: false; error: DomainError };   // server actions
```
Route handlers return the same `error` object as JSON with status: UNAUTHENTICATED 401, FORBIDDEN 403, NOT_FOUND 404, VALIDATION 422, CONFLICT 409, RATE_LIMITED 429. `message` is user-facing copy in the app's voice (§7.9).

### 5.3 Data
- IDs: `uuid` primary keys, `default gen_random_uuid()`. Auth.js tables follow the adapter's schema. Shelters also have a unique `slug`.
- Timestamps: `timestamptz`, stored UTC, displayed `Asia/Kolkata`, `created_at` / `updated_at` on every table.
- Money: integer rupees (`fee_inr`). Display `₹3,500`.
- Enums: fixed in code as `as const` arrays and mirrored as Postgres enums. Not user-configurable.
- Delete: pets are never hard-deleted (status `archived`). Shortlist items and notifications are hard-deleted. Account deletion: §13.
- Pagination: cursor-based. `{ items: T[]; nextCursor: string | null }`, default limit 24, max 48. Cursor = opaque base64 of the sort key + id.
- Validation: zod schemas in `application/dto`; server actions parse `FormData` → DTO before calling a use case.

### 5.4 Mutations & reads
- Mutations: Server Actions in `app/**/actions.ts`, each a one-liner through `composition/actions.ts` (`runAction(useCase, schema)`), returning `ActionResult`.
- Reads: Server Components call query use cases through the container.
- Route handlers only where a client must fetch: auth, message polling, photo upload, test mail reader (§11).

## 6. Quality gates

### 6.1 Testing per slice
- Unit: every domain rule and use case (in-memory adapters from `tests/support`).
- Repository integration: Drizzle repos against `TEST_DATABASE_URL` (truncate between files).
- UI slices: one happy-path Playwright spec + agent-browser smoke with screenshot `.agent/screenshots/TASK-<id>-<n>.png`.
- a11y: `@axe-core/playwright` check in each e2e spec.

### 6.2 Test sign-in
`NODE_ENV=test` / `MAIL_DRIVER=capture`: `CaptureMailer` stores mails in the `test_mail` table. `GET /api/test/mail?to=<email>` (only mounted when `MAIL_DRIVER=capture`) returns the latest mail. The Playwright fixture `signInAs(role)` requests a magic link for a seeded user and follows it.

### 6.3 Layer boundaries
ESLint `no-restricted-imports` per folder: `domain/**` may not import `@/application|@/infrastructure|@/ui|@/app|next|react`; `application/**` may not import `@/infrastructure|@/ui|@/app|next`; `ui/**` and `app/**` may not import `@/infrastructure`. CI = `npm run lint` fails on violation.

## 7. Design system (built before any screen)

Visual source of truth: locked prototype `design/directions/index.html` (Discover + Pet profile). Tokens live in `src/ui/design-system/tokens/tokens.json`; `scripts/build-tokens.mjs` generates `src/styles/tokens.css`. A dev-only gallery route `/dev/design-system` renders every token, icon, primitive and pattern in every state, and is the visual test target.

### 7.1 Principles
1. **One job per screen.** The first screen of each page answers one question; everything else is below or behind a tap.
2. **Photography leads, chrome recedes.** Pets are the colour; UI is warm neutral.
3. **Asymmetric by grid, not by decoration.** Splits of 5/7, 7/5, 4/8 on a 12-column grid; overlap and offset media; no shapes for their own sake.
4. **No boxed-card walls.** Content sits on the page. Radius belongs to media and controls; containers never get border + radius + shadow together. At most one evenly repeating grid region per page (browse results).
5. **Every control explains itself.** Visible labels, verbs on buttons, reasons on matches.
6. **Motion answers the person.** Transitions confirm actions (card flies out, count bumps, dock springs in). No scroll-triggered reveals. Everything rests under `prefers-reduced-motion`.

### 7.2 Tokens (3 tiers)
- **Reference** (`ref.*`): raw palette and scales.
- **Semantic** (`color.*`, `space.*`, `radius.*`…): purpose names used by components.
- **Component** (`button.*`, `deck.*`…): only where a component needs its own knob.

Naming: `{category}-{property}-{variant}-{state}` → CSS var `--color-text-muted`, `--button-primary-bg-hover`.

**Colour (semantic → ref)**

| Token | Value | Use |
|---|---|---|
| `color-bg-page` | `#FBF8F4` | Page |
| `color-bg-raised` | `#FFFFFF` | Panels, sheets, dock contents |
| `color-bg-subtle` | `#F3EEE7` | Secondary buttons, hover rows, chips |
| `color-bg-subtle-strong` | `#ECE5DC` | Pressed subtle, meter track |
| `color-text-primary` | `#231F1C` | Text, primary buttons |
| `color-text-secondary` | `#4A433E` | Long-form text |
| `color-text-muted` | `#7B726B` | Meta, captions (≥ 4.5:1 on page) |
| `color-text-faint` | `#A0968E` | Placeholders, hints (non-essential only) |
| `color-border-hairline` | `rgba(35,31,28,.09)` | Dividers |
| `color-border-strong` | `rgba(35,31,28,.16)` | Inputs, outline controls |
| `color-accent` | `#EC6A3C` | Sentence-filter answers, save heart, unread dot |
| `color-accent-soft` / `-ink` | `#FCE6DC` / `#A8411C` | Warm pill bg / text |
| `color-positive` / `-soft` | `#2F6B4F` / `#E3EFE7` | Fit ticks, verified |
| `color-danger` / `-soft` | `#B3261E` / `#FBE7E5` | Errors, destructive |
| `color-overlay-scrim` | `rgba(20,16,13,.78→0)` | Photo text gradient |

Rules: text on accent is never body size; `color-text-faint` never carries required information; no violet/lilac anywhere.

**Type** — system stack `-apple-system, BlinkMacSystemFont, "SF Pro Display/Text", "Inter", "Segoe UI", Roboto, sans-serif` (Inter self-hosted via `next/font` as the non-Apple fallback). Tracking negative and size-dependent.

| Token | Size / line / weight / tracking |
|---|---|
| `type-display` | clamp(2.75rem, 6.2vw, 5.5rem) / 1.02 / 600 / -0.035em |
| `type-sentence` | clamp(2rem, 3.6vw, 3.125rem) / 1.18 / 600 / -0.03em |
| `type-title-1` | clamp(2.25rem, 4.4vw, 3.5rem) / 1.05 / 600 / -0.03em |
| `type-title-2` | clamp(1.625rem, 2.6vw, 2.125rem) / 1.12 / 600 / -0.025em |
| `type-title-3` | 1.375rem / 1.25 / 600 / -0.02em |
| `type-headline` | 1.0625rem / 1.3 / 600 / -0.015em |
| `type-body` | 1.0625rem (17px) / 1.47 / 400 / -0.011em (16px below `bp-compact`) |
| `type-callout` | 0.9375rem / 1.4 / 400 |
| `type-footnote` | 0.8125rem / 1.38 / 500 |
| `type-numeral` | 2.75rem / 1 / 600 / -0.04em, tabular |

**Space** — 4 px base in rem: `space-1` 0.25rem … `space-16` 4rem, plus fluid `space-section` clamp(3rem, 6vw, 5rem), `space-edge` clamp(1.25rem, 4vw, 3rem).

**Radius** — `radius-xl` 2rem (deck cards, hero media, gallery), `radius-lg` 1.375rem (photos, panels), `radius-md` 0.875rem (inputs, row hover, slot picker), `radius-sm` 0.625rem (thumbnails), `radius-pill`. No other values.

**Elevation** — `shadow-float` (controls on page), `shadow-pop` (deck top card, sticky panel, dock, sheets). No other shadows.

**Motion** — durations `motion-fast` 150 ms, `motion-base` 250 ms, `motion-slow` 450 ms; easings `ease-out` cubic-bezier(.2,.8,.2,1), `ease-spring` cubic-bezier(.34,1.4,.5,1). Photo hover zoom 1.03; linked rows lift 2 px; press scale .97; deck exit translate ±120 % with 8° rotation.

**Layout** — 12-col grid, gutter 1.5rem, `size-wrap` 80rem, `size-nav` 4.25rem desktop / 3.5rem compact. Breakpoints `bp-compact` 47.5rem, `bp-medium` 64rem, `bp-wide` 80rem.

### 7.3 Iconography
Own set, drawn on a 24 px grid, 1.6 px stroke, round caps/joins, `currentColor`, no fills except active heart. Lives in `ui/design-system/icons`. No third-party icon library. Required set: search, heart, x, undo, share, bell, message, arrow-right, chevron-left/right/down, check, shield-check, home, doc, user, grid, filter, pin, map, calendar, clock, camera, upload, trash, edit, plus, more, log-out, settings, dog, cat, paw, senior (glasses), kids, flat (building), moon (calm), bolt (active), syringe (health), leaf, inbox, eye, eye-off, warning, info. The Google "G" is used only as the official brand mark on the Google button.

### 7.4 Component inventory

Every component documents: purpose, anatomy, variants (≤ 5), states (default, hover, active/pressed, focus-visible, disabled, loading, error, empty where relevant), a11y, responsive behaviour, tokens used.

**Primitives**: `Button` (primary, secondary, ghost, danger; md 48 px / lg 56 px; loading), `IconButton`, `RoundAction` (60 px circular, deck actions), `TextLink`, `Pill` (neutral, positive, warm, glass), `Avatar` / `AvatarStack`, `TextField`, `TextArea`, `Select`, `InlineSelect` (sentence slot: accent text, underline, chevron, `field-sizing: content`), `Checkbox`, `Switch` (`role="switch"`), `RadioTiles` (slot picker), `SegmentedControl`, `Meter`, `Spinner`, `Skeleton`, `VisuallyHidden`.

**Patterns**: `SentenceFilter`, `MatchCount` (numeral with bump), `MatchDeck` (stacked cards, keyboard ←/→, swipe on touch, `aria-roledescription="carousel"`, live region announcing the current pet), `FitReasons`, `PetRow` (thumb + name + one reason + distance), `PetTile` (photo-first media item for browse results), `Gallery` (1 large + 2, "Show all photos" lightbox), `TraitList`, `StatusTrack` (vertical timeline), `ApplicationPipeline` (shelter columns with buttons, no drag), `ShortlistDock`, `CompareTable`, `MessageThread` + `Composer`, `NotificationItem`, `PhotoUploader` (drop, reorder by buttons, cover pick, progress), `EmptyState` (sentence + one action), `Toast`, `ConfirmDialog`, `Sheet` (bottom sheet on compact, side sheet on wide), `MapView` + `PlacePeek`.

**Layout**: `TopNav` (frosted, sticky), `TabBar` (compact), `PageGrid`, `StickyPanel`, `MobileActionBar`, `Breadcrumbs`, `ShelterShell` (sidebar on wide, tab bar on compact).

### 7.5 Adaptive behaviour (not just reflow)

| Element | ≥ bp-medium | < bp-medium | < bp-compact |
|---|---|---|---|
| Navigation | TopNav with links | TopNav icons only | TabBar (5 items) + slim TopNav |
| Discover | Sentence 5 cols / deck 7 cols | stacked | stacked, deck full width, 3 actions span width |
| Pet profile apply | StickyPanel right | inline after content | MobileActionBar (fee + Apply) |
| Filters (/pets) | left rail | Sheet | full-height Sheet |
| Shortlist dock | bottom-left pill | bottom-left | full-width above TabBar |
| Gallery | 1+2 mosaic | 1+2 | single swipeable photo, edge to edge |
| Shelter dashboard | sidebar + pipeline columns | pipeline columns scroll | one status at a time via SegmentedControl |
| Hover affordances | hover + focus | tap equivalents | tap equivalents; 44 px targets |

### 7.6 Accessibility (WCAG 2.2 AA)
Real `<button>`/`<a>`; visible labels; focus ring 2 px `color-text-primary` + 3 px offset on every interactive element; contrast ≥ 4.5:1 for text; `aria-live` for match count, deck and toasts; keyboard support for deck and sheets (Esc closes, focus trapped and restored); reduced motion honoured; touch targets ≥ 44 px; images have meaningful `alt`.

### 7.7 Voice
Plain, warm, short. Sentence case. Buttons are verb + object ("Apply to adopt", "Book this slot", "Mark as adopted"). Errors say what happened and what to do, without apology. Empty states invite one action. No emoji, no exclamation spam, no middle-dot meta strings (use commas).

## 8. Key user flows

### FLOW-1: Sign in / sign up and choose a role
- **Actor:** guest · **Entry:** "Sign in" in TopNav, or any gated action (♥, Apply, Message) → `/sign-in?next=<url>` · **Pre:** none

**Steps**
1. `/sign-in` shows "Continue with Google" (primary) and an email field + "Email me a sign-in link" (secondary). Apple button hidden (P-14).
2a. Google → Auth.js OAuth → callback creates `users` + `accounts` row if new.
2b. Email → Auth.js Resend provider sends a link (valid 24 h); page shows "Check your inbox" with the address and "Use a different email". Link → session.
3. New user (no `role`) → `/welcome`: two large choices "I want to adopt" / "I work at a shelter" + name field (prefilled from Google). Submit → `ChooseRole` sets `users.role`.
4. Adopter → `next` URL or `/`. Shelter staff → `/shelter/register` (FLOW-7).
5. Sign out from avatar menu / Settings → `/`.

**Success:** session cookie set; `users.role` not null; redirected to `next`.
**States:** loading on buttons; email invalid → inline "Enter an email like name@example.com"; mail send failure → toast "We couldn't send the link. Try again in a minute."; expired/used link → `/sign-in?error=Verification` with "That link has expired. Send a new one."; OAuth cancelled → back to `/sign-in`, no error toast; rate limit 5 links/email/hour → RATE_LIMITED message.
**Edge:** same email via Google and magic link → one user (Auth.js `allowDangerousEmailAccountLinking` for Google only, email verified by Google). Role cannot be changed after choosing (support only).
**Hands off to:** FLOW-2, FLOW-7.

```mermaid
flowchart LR
  A[Gated action / Sign in] --> B[/sign-in/]
  B -->|Google| C[OAuth] --> D{role?}
  B -->|Email| E[Check inbox] -->|link| D
  D -->|none| F[/welcome/] -->|adopter| G[next or /]
  F -->|shelter| H[/shelter/register/]
  D -->|set| G
```

### FLOW-2: Tell us about your home → see pets that fit
- **Actor:** guest or adopter · **Entry:** `/` (Discover) · **Pre:** none

**Steps**
1. `/` renders greeting ("Good evening, Mira" if signed in, else "Find a pet that fits your home"), the `SentenceFilter` and the `MatchDeck`.
2. Sentence: "I live in [a flat | a house with a garden] with [just adults | kids | a cat | another dog], and I'm out [a few hours | most of the day]." plus area chip "near [Indiranagar ▾]" (seeded `localities`).
3. Any change → `GetMatches(criteria)` → count updates with bump animation ("9 pets fit your home, within 10 km of Indiranagar") and the deck reloads, ranked by score then longest waiting.
4. Criteria persist: adopters → `adopter_profiles.match_criteria`; guests → cookie `pd_criteria` (no PII).
5. Deck card: photo, name, breed + age + distance, "Waiting N days" if ≥ 30, up to 3 `FitReasons`. Actions: ✕ "Not for me" (hides for 30 days: `dismissals` for adopters, session memory for guests), ♥ add to shortlist (FLOW-3), "Meet <name>" → `/pets/[id]`. Keyboard ←/→; swipe on touch.
6. Below: "Also a good fit" — next 4 matches as `PetRow`, plus "Browse every pet" → `/pets`.
7. `/pets`: full browse with filter rail/sheet (species, age band, size, sex, good with kids/cats/dogs, flat-friendly, distance ≤ 5/10/25 km), sort (best fit, nearest, longest waiting, newest), cursor pagination "Show more".

**Success:** adopter sees ranked, explained matches for their criteria.
**States:** loading → deck skeleton + count shimmer; zero matches → EmptyState "No pets fit all of that yet. Try 'a few hours' or a wider area." with a one-tap loosen suggestion; deck exhausted → "You've seen everyone who fits. Browse every pet" ; error → inline retry.
**Edge:** guest ♥ → sign-in with `next` = current URL and pending action replayed after sign-in; pets with status ≠ `available` never appear; reserved pets appear only on `/pets` with a "Reserved" pill when filter "Include reserved" is on.
**Hands off to:** FLOW-3, FLOW-1.

```mermaid
flowchart LR
  A[/ Discover/] --> B[SentenceFilter change] --> C[GetMatches] --> D[Count + Deck]
  D -->|✕| D
  D -->|♥| E[FLOW-3 shortlist]
  D -->|Meet| F[/pets/:id/]
  A --> G[/pets browse/] --> F
```

### FLOW-3: Pet profile, shortlist and compare
- **Actor:** guest / adopter · **Entry:** deck "Meet", `PetRow`, `/pets` tile, shelter page

**Steps**
1. `/pets/[id]`: breadcrumbs, name, pills (breed, age, sex + neuter, weight, waiting), Share, ♥ Shortlist, `Gallery`, "Why she fits your home" (fit reasons for current criteria, or plain traits if none), story, "Energy and needs" meters, "Listed by" shelter block (verified, typical reply, adoptions, "Message the shelter" → requires application, else disabled with tooltip "Apply first to message"), `StickyPanel` (fee, inclusions, "Apply to adopt", note "You won't pay anything until pickup.", next-steps `StatusTrack`).
2. ♥ → `AddToShortlist` → heart fills, `ShortlistDock` springs in with avatars + "N on your shortlist" + "Compare".
3. `/shortlist`: saved pets as `PetRow`s with remove (undo toast 5 s); pets no longer available show "Adopted" / "Reserved" state.
4. Select 2–4 → "Compare" → `/shortlist/compare?ids=` `CompareTable`: photo, age, size, energy, kids/cats/dogs, flat-friendly, alone hours, fee, distance, shelter; differences highlighted; "Apply" per column.

**Success:** pet in `shortlist_items`; compare shows side-by-side facts.
**States:** pet not found / archived → 404 page "This pet's page has moved on" + Browse; shortlist empty → EmptyState with "Go to Discover"; compare with < 2 → button disabled with hint.
**Edge:** shortlist max 30 (CONFLICT message); shortlisted pet adopted → notification (FLOW-6).
**Hands off to:** FLOW-4.

```mermaid
flowchart LR
  A[/pets/:id/] -->|♥| B[Shortlist + Dock] --> C[/shortlist/] --> D[/shortlist/compare/]
  A -->|Apply| E[FLOW-4]
  D -->|Apply| E
```

### FLOW-4: Adopter profile, apply, track
- **Actor:** adopter · **Entry:** "Apply to adopt" · **Pre:** signed in as adopter (else FLOW-1 with `next`)

**Steps**
1. If `adopter_profiles.completed_at` is null → `/profile/adopter?next=/pets/[id]/apply`: 3-step form with progress (Home: type, own/rent, landlord allows pets, garden, locality; Household: adults, children + ages, other pets; Routine: hours away, who cares when away, experience, why adopt). Save per step (`SaveAdopterProfile`), resumable.
2. `/pets/[id]/apply`: profile summary (edit link), pet-specific questions (where will she sleep, plan for the first two weeks — 500 chars each), consent checkbox "I agree to the adoption terms" (links `/legal/adoption-agreement`). "Send application" → `SubmitApplication`.
3. Creates `applications` (status `submitted`), `application_events`, a message `threads` row; emits `ApplicationSubmitted` → shelter notified (FLOW-6).
4. Confirmation `/applications/[id]`: `StatusTrack` (Submitted ✓, Shelter review, Visit, Approved, Adopted), "What happens next" copy, visit section (FLOW-5), thread (FLOW-6), "Withdraw application" (ConfirmDialog).
5. `/applications`: list with pet thumb, status pill, last update, unread count.

**Success:** application persisted, shelter notified, adopter sees status.
**States:** field errors inline; duplicate open application for same pet → CONFLICT "You've already applied for Juniper" with link; pet became unavailable meanwhile → CONFLICT "Juniper was just reserved by another family" + similar pets; > 5 open applications → CONFLICT "You can have up to 5 open applications."; server error → toast, form preserved.
**Edge:** double submit → one application (unique partial index on `(adopter_id, pet_id) where status in open`); withdraw allowed in any open status.
**Hands off to:** FLOW-5, FLOW-6.

```mermaid
flowchart LR
  A[Apply] --> B{profile complete?}
  B -->|no| C[/profile/adopter/ 3 steps] --> D
  B -->|yes| D[/pets/:id/apply/] -->|Send| E[SubmitApplication]
  E -->|ok| F[/applications/:id/]
  E -->|conflict| G[Inline message]
  F --> H[FLOW-5 visit] & I[FLOW-6 thread]
```

### FLOW-5: Book a visit
- **Actor:** adopter · **Entry:** visit section of `/applications/[id]` · **Pre:** application status `in_review` (shelter moved it; before that the section says "You can book a visit once the shelter has reviewed your application")

**Steps**
1. Section shows the shelter's open slots for the next 14 days as `RadioTiles` grouped by day (day tiles, then times).
2. Select → "Book Sat 12 Dec, 11:30" → `BookVisit` (transaction: slot `booked_count < capacity`, create `visits` row `scheduled`, application → `visit_scheduled`, event + notification).
3. Booked state: date, time, address, "Add to calendar" (.ics download), "Reschedule" (cancel + pick again), "Cancel visit".
4. Shelter marks visit `completed` or `no_show` (FLOW-8).

**Success:** visit stored, slot capacity decremented, both parties notified.
**States:** no slots → "No open visit times yet. We'll notify you when the shelter adds some." (subscribes to `SlotsPublished`); slot taken concurrently → CONFLICT "That time was just taken. Pick another." and list refreshes; cancel < 12 h before → allowed with warning copy.
**Edge:** one active visit per application; past slots never listed.
**Hands off to:** FLOW-8 (shelter outcome).

```mermaid
flowchart LR
  A[/applications/:id/ in_review] --> B[Pick slot] --> C[BookVisit tx]
  C -->|ok| D[Visit scheduled + notify]
  C -->|taken| B
  D --> E[Reschedule / Cancel]
```

### FLOW-6: Messages and notifications
- **Actor:** adopter, shelter_staff · **Entry:** application thread, `/messages`, `/shelter/messages`, bell

**Steps**
1. One thread per application, created on submit. Participants: adopter + all staff of the shelter.
2. `MessageThread` shows bubbles (own right, ink; other left, subtle), day separators, read receipts ("Seen"), `Composer` (Enter sends, Shift+Enter newline, 2,000 chars).
3. `SendMessage` stores message; emits `MessageSent`.
4. Open thread polls `GET /api/threads/[id]/messages?after=<cursor>` every 10 s (pauses when tab hidden); marks read on view.
5. Notifications: `NotificationDispatcher` subscribes to domain events, writes `notifications` rows (in-app) and sends email per user preference. Bell shows unread count; `/notifications` lists items grouped Today / Earlier; "Mark all as read".
6. Events → recipients: ApplicationSubmitted → shelter staff; ApplicationStatusChanged → adopter; VisitBooked/Cancelled → both; MessageSent → other party (email only if still unread after 10 min, max 1 email per thread per hour); ShortlistedPetUnavailable → adopter; SlotsPublished → adopters waiting on that shelter; ShelterVerified → shelter owner.

**Success:** message visible to the other party within ~10 s; notification + email delivered per prefs.
**States:** empty thread → "Say hello to Riverside Paws. They usually reply within 2 days."; send failure → bubble with "Not sent. Retry"; closed application (declined/withdrawn/adopted) → thread read-only with note.
**Edge:** XSS — messages rendered as text, links auto-linked with `rel="noopener nofollow"`.
**Hands off to:** any.

```mermaid
flowchart LR
  A[Use case] -->|domain event| B[EventBus] --> C[NotificationDispatcher]
  C --> D[notifications row] --> E[Bell + /notifications]
  C -->|prefs| F[Mailer → Resend]
  G[Thread view] -->|poll 10s| H[/api/threads/:id/messages/]
```

### FLOW-7: Shelter onboarding and pet listing
- **Actor:** shelter_staff · **Entry:** `/welcome` choice, or `/shelter/register`

**Steps**
1. `/shelter/register`: name, registration number (text), locality, address, coordinates (Mapbox geocode of address or map pin drop), phone, public email, description, logo upload. `RegisterShelter` → `shelters` (status `pending`), `shelter_members` (owner).
2. Pending dashboard: "We're checking your shelter. You can prepare listings now; they go live once you're verified."
3. Operator runs `npm run shelter:verify -- <slug>` → `VerifyShelter` use case (actor = system/admin) → status `verified`, `ShelterVerified` notification.
4. `/shelter/pets` table/list: photo, name, status, applications count, days listed; filters by status. "List a pet".
5. `/shelter/pets/new` (and `/[id]/edit`): sections Basics (name, species, breed, sex, birth date or age estimate, size, weight), Fit (good with kids/cats/dogs: yes/no/unknown; flat-friendly; max alone hours; energy 1–5; exercise; grooming; house-trained), Health (vaccinated, microchipped, neutered, notes), Story (≤ 1,200 chars), Fee (₹, inclusions), Photos (`PhotoUploader`, 1–10, JPEG/PNG/WebP/HEIC ≤ 10 MB each, cover = first). Save as draft or Publish.
6. Publish requires verified shelter + ≥ 1 photo + required fields → status `available`, `listed_at` set.
7. Status actions: Unpublish (→ draft), Archive, Mark reserved / available (manual).

**Success:** pet visible on Discover/browse with correct fit attributes.
**States:** pending shelter → Publish disabled with reason; upload errors per file ("This photo is over 10 MB"); validation inline; unsaved-changes guard on leave.
**Edge:** only members of the pet's shelter may edit (FORBIDDEN otherwise); archived pets keep their applications history.
**Hands off to:** FLOW-8.

```mermaid
flowchart LR
  A[/shelter/register/] --> B[pending] -->|CLI verify| C[verified]
  C --> D[/shelter/pets/new/] -->|Publish| E[available on Discover]
  B --> D -->|Save draft| F[draft]
```

### FLOW-8: Review applications, visit slots, mark adopted
- **Actor:** shelter_staff (verified shelter) · **Entry:** `/shelter` dashboard, notification

**Steps**
1. `/shelter` dashboard: counts (new applications, visits today, pets listed), "Needs your attention" list.
2. `/shelter/applications`: `ApplicationPipeline` columns New (submitted), In review, Visit, Approved; each item = adopter name, pet thumb, submitted date, home summary ("Flat, 2 kids, out 4 h"). Filter by pet.
3. `/shelter/applications/[id]`: adopter profile (full), pet answers, fit check against pet attributes (mismatches flagged), thread, history. Actions per state machine (§9.3): Start review, Approve, Decline (reason required, template choices + free text; adopter sees the message), Mark visit completed / no-show, Mark adopted.
4. `/shelter/visits`: weekly calendar list; "Add slots" sheet (date range, weekdays, times, duration 30/45/60, capacity 1–3) → `PublishVisitSlots`; delete unbooked slots; list of booked visits.
5. Mark adopted (from Approved): `CompleteAdoption` tx → application `adopted`, pet `adopted`, all other open applications for the pet → `declined` with system reason "This pet has been adopted", notifications to all.

**Success:** application reaches `adopted`; pet leaves listings; other applicants informed.
**States:** empty pipeline → "No applications yet. Pets with three or more photos get twice the interest." (copy only, no stat claim); illegal transition → CONFLICT; stale view → reload prompt.
**Edge:** approving reserves the pet (status `reserved`) and holds other applications in their status; declining or withdrawing the approved application returns the pet to `available`.
**Hands off to:** FLOW-6.

```mermaid
stateDiagram-v2
  [*] --> submitted
  submitted --> in_review: shelter
  in_review --> visit_scheduled: adopter books
  visit_scheduled --> in_review: visit cancelled / no_show
  visit_scheduled --> approved: shelter
  in_review --> approved: shelter
  approved --> adopted: shelter
  submitted --> declined
  in_review --> declined
  visit_scheduled --> declined
  approved --> declined
  submitted --> withdrawn: adopter
  in_review --> withdrawn
  visit_scheduled --> withdrawn
  approved --> withdrawn
```

### FLOW-9: Shelters directory and map
- **Actor:** anyone · **Entry:** TopNav "Shelters", "Map" tab in Shelters, shelter block on a pet profile

**Steps**
1. `/shelters`: verified shelters sorted by distance from the chosen locality; each row: logo, name, locality, pets available, typical reply; segmented "List | Map".
2. Map view (`/shelters?view=map`): Mapbox, warm custom style, pitch 45°, HTML markers (logo in circle), "You are here" = locality centroid; tapping a marker opens `PlacePeek` (bottom sheet on compact) with "See pets" and "Directions" (Google Maps URL).
3. `/shelters/[slug]`: header (logo, name, verified, about, hours, address + small static map), pets available (`PetTile` results), contact (only after an application; else "Apply for a pet to message this shelter").

**Success:** adopter finds shelters and their pets by place.
**States:** Mapbox fails / no WebGL → list view with notice "Map unavailable, showing the list"; no shelters in range → widen distance suggestion.
**Hands off to:** FLOW-3.

```mermaid
flowchart LR
  A[/shelters/] -->|List| B[rows] --> D[/shelters/:slug/]
  A -->|Map| C[Mapbox + PlacePeek] --> D --> E[FLOW-3]
```

### FLOW-10: Account settings
- **Actor:** adopter, shelter_staff · **Entry:** avatar menu → Settings, TabBar "Profile"

**Steps**
1. `/settings`: Profile (name, photo), Email (read-only, from provider), Area (locality), Notifications (per category: applications, visits, messages, shortlist, new matches — in-app always on, email toggle), Adopter profile link (adopters), Shelter profile link (owners), Sign out, Delete account.
2. Delete account → ConfirmDialog typing "delete" → `DeleteAccount` (§13). Shelter owners must transfer or close the shelter first (v1: blocked with message "Contact support to close a shelter").

**Success:** preferences persisted and respected by FLOW-6.
**States:** save → toast "Saved"; errors inline.

### App map

```mermaid
flowchart LR
  F1[FLOW-1 Sign in + role] --> F2[FLOW-2 Discover/match]
  F2 --> F3[FLOW-3 Profile/shortlist/compare]
  F3 --> F4[FLOW-4 Apply/track]
  F4 --> F5[FLOW-5 Visit]
  F4 --> F6[FLOW-6 Messages/notifications]
  F1 --> F7[FLOW-7 Shelter onboarding/listing]
  F7 --> F2
  F7 --> F8[FLOW-8 Review/slots/adopted]
  F8 --> F6
  F8 --> F5
  F9[FLOW-9 Shelters/map] --> F3
  F1 --> F10[FLOW-10 Settings]
  F10 --> F6
```

## 9. Core features & acceptance criteria

### 9.1 Matching (FLOW-2) — `domain/matching`
Hard constraints (Specification): flat → `flat_friendly = true`; kids → `good_with_kids = 'yes'`; a cat → `good_with_cats = 'yes'`; another dog → `good_with_dogs = 'yes'`; out a few hours → `max_alone_hours ≥ 3`; out most of the day → `max_alone_hours ≥ 7`; distance ≤ radius (default 10 km). Score (0–100): +20 each satisfied soft trait (unknown counts 0), +10 energy fit (flat → energy ≤ 3), −1 per km, + min(waiting_days/3, 15). Reasons = up to 3 strongest satisfied constraints, phrased from a fixed copy table ("Good with kids", "Settles in flats", "Fine alone for 8 hours").
- AC: given seed data and criteria (flat, kids, few hours), `GetMatches` returns only pets meeting all hard constraints, ordered by score desc then waiting desc.
- AC: count equals total matching pets (not page size).
- AC: unknown compatibility never satisfies a hard constraint.

### 9.2 Feature list (each maps to flows)

| ID | Feature | Flows | Acceptance (summary; full criteria live in task specs) |
|---|---|---|---|
| F-1 | Auth: Google + magic link, role choice | 1 | New Google user lands on `/welcome`; magic link signs in; gated actions redirect back with action replayed |
| F-2 | Sentence filter + match count + deck | 2 | Changing any slot updates count and deck within 300 ms (server action); ←/→ keys act on deck |
| F-3 | Browse `/pets` with filters, sort, pagination | 2 | Filters reflected in URL; back button restores state; 24 per page |
| F-4 | Pet profile | 3 | Shows fit reasons for current criteria; 404 for archived |
| F-5 | Shortlist, dock, compare | 3 | Add/remove with undo; compare 2–4; dock count accurate across pages |
| F-6 | Adopter profile (3 steps) | 4 | Resumable; required fields validated; `completed_at` set on finish |
| F-7 | Apply + application detail + list | 4 | One open application per pet; ≤ 5 open; status track matches state |
| F-8 | Visit slots + booking | 5, 8 | Capacity never exceeded under concurrent booking (tested) |
| F-9 | Messaging with polling | 6 | Message appears for other party ≤ 12 s; read receipts |
| F-10 | Notifications in-app + email + prefs | 6, 10 | Each event in §FLOW-6 step 6 produces the right rows/emails; prefs respected |
| F-11 | Shelter registration + CLI verify | 7 | Pending cannot publish; `shelter:verify` flips status and notifies |
| F-12 | Pet listing CRUD + photos | 7 | Publish requires ≥ 1 photo; images resized to 3 sizes WebP |
| F-13 | Application pipeline + decisions + adopted | 8 | Only legal transitions; adoption closes other applications |
| F-14 | Shelters directory + Mapbox map | 9 | Map markers = verified shelters; fallback list on map failure |
| F-15 | Settings + delete account | 10 | Prefs persist; deletion per §13 |
| F-16 | Design system + gallery route | all | Every component/state renders on `/dev/design-system`; tokens only |
| F-17 | Legal placeholder pages | 4 | `/legal/terms`, `/legal/privacy`, `/legal/adoption-agreement` exist, marked "Draft — pending legal review" |

### 9.3 Application state machine
Statuses: `submitted`, `in_review`, `visit_scheduled`, `approved`, `adopted`, `declined`, `withdrawn`. Open = first four. Terminal = last three. Transitions and actors as in the FLOW-8 diagram; `ApplicationStatus.transition(from, to, actorRole)` returns `Result`. Every transition writes `application_events (from, to, actor_id, reason, created_at)`.

### 9.4 Permissions (initial map)
```
guest:          pet.read, shelter.read
adopter:        + shortlist.manage, adopterProfile.manage, application.create, application.readOwn, application.withdrawOwn,
                  visit.bookOwn, thread.participate, notification.readOwn, account.manage
shelter_staff:  pet.read, shelter.read, shelter.manageOwn, pet.manageOwnShelter, application.readOwnShelter,
                  application.decideOwnShelter, visitSlot.manageOwnShelter, thread.participate, notification.readOwn, account.manage
admin:          shelter.verify, shelter.read, pet.read (future: user.manage, pet.moderate)
```
Ownership ("Own", "OwnShelter") is checked in `policies.ts` against the resource. Adding admin features = add permissions + new use cases; existing use cases unchanged.

## 10. Data model (Drizzle, Postgres)

| Table | Key fields (type, constraints) |
|---|---|
| `users` (Auth.js) | id uuid pk, name text, email text unique, email_verified timestamptz, image text, role enum(`adopter`,`shelter_staff`,`admin`) null, locality_id uuid fk null, created_at, updated_at |
| `accounts`, `sessions`, `verification_tokens` | Auth.js Drizzle adapter schema |
| `localities` | id, name text, city text, lat numeric(9,6), lng numeric(9,6) — seeded Bengaluru list |
| `adopter_profiles` | user_id pk fk users cascade, home_type enum(`flat`,`house`), tenure enum(`own`,`rent`), landlord_allows_pets bool null, has_garden bool, adults int 1–10, children int 0–10, children_ages text, other_pets jsonb `{cats:int,dogs:int,other:text}`, hours_away int 0–16, care_plan text ≤500, experience enum(`first_time`,`had_pets`,`experienced`), motivation text ≤500, match_criteria jsonb, completed_at timestamptz null |
| `shelters` | id, slug unique, name, registration_no text, status enum(`pending`,`verified`,`suspended`), locality_id fk, address text, lat, lng, phone text, email text, about text ≤1,200, logo_path text, hours text, typical_reply_hours int default 48, verified_at |
| `shelter_members` | shelter_id fk, user_id fk unique, member_role enum(`owner`,`staff`), pk(shelter_id,user_id) |
| `pets` | id, shelter_id fk, name, species enum(`dog`,`cat`), breed text, sex enum(`male`,`female`), neutered bool, birth_date date null, age_estimate_months int null, size enum(`small`,`medium`,`large`), weight_kg numeric(4,1), good_with_kids/cats/dogs enum(`yes`,`no`,`unknown`), flat_friendly bool, max_alone_hours int 0–12, energy int 1–5, exercise_hours numeric(3,1), grooming enum(`low`,`weekly`,`high`), house_trained bool, vaccinated bool, microchipped bool, health_notes text, story text ≤1,200, fee_inr int ≥ 0, fee_includes text, status enum(`draft`,`available`,`reserved`,`adopted`,`archived`), listed_at timestamptz null, adopted_at null. Index (status, shelter_id), (species, status) |
| `pet_photos` | id, pet_id fk cascade, path_base text, width int, height int, position int, alt text; unique(pet_id, position) |
| `shortlist_items` | user_id fk, pet_id fk, created_at, pk(user_id, pet_id) |
| `dismissals` | user_id, pet_id, until timestamptz, pk(user_id, pet_id) |
| `applications` | id, pet_id fk, adopter_id fk null (null after account deletion), shelter_id fk (denormalised), status enum §9.3, answers jsonb `{sleepingPlace, firstWeeksPlan}`, profile_snapshot jsonb (adopter profile at submit), decline_reason text null, created_at, updated_at. Unique partial index (adopter_id, pet_id) where status in open |
| `application_events` | id, application_id fk cascade, from_status null, to_status, actor_id null, reason text null, created_at |
| `visit_slots` | id, shelter_id fk, starts_at timestamptz, duration_min int in (30,45,60), capacity int 1–3, booked_count int default 0 check booked_count ≤ capacity |
| `visits` | id, slot_id fk, application_id fk unique where status='scheduled', status enum(`scheduled`,`cancelled`,`completed`,`no_show`), created_at |
| `threads` | id, application_id fk unique |
| `messages` | id, thread_id fk cascade, sender_id fk null, body text ≤2,000, created_at; index (thread_id, created_at) |
| `thread_reads` | thread_id, user_id, last_read_at, pk(thread_id,user_id) |
| `notifications` | id, user_id fk cascade, type enum, payload jsonb, read_at null, created_at; index (user_id, read_at) |
| `notification_prefs` | user_id pk, email_applications, email_visits, email_messages, email_shortlist, email_matches bools default true |
| `test_mail` | id, to text, subject, html, text, created_at — created only by test migration, used when `MAIL_DRIVER=capture` |

Seed (`npm run db:seed`, idempotent): 12 localities, 3 verified + 1 pending shelters, 24 pets with photos from `design/directions/img/` copied to `public/seed/`, test users per P-8 (`adopter@test.pawdopt.dev` complete profile, `new-adopter@test.pawdopt.dev`, `staff@test.pawdopt.dev` verified shelter owner, `pending@test.pawdopt.dev`), visit slots for the next 14 days, 2 sample applications.

## 11. Interface design

### Routes (pages)
Public: `/`, `/pets`, `/pets/[id]`, `/shelters`, `/shelters/[slug]`, `/sign-in`, `/legal/*`.
Adopter: `/welcome`, `/shortlist`, `/shortlist/compare`, `/profile/adopter`, `/pets/[id]/apply`, `/applications`, `/applications/[id]`, `/messages`, `/notifications`, `/settings`.
Shelter: `/shelter`, `/shelter/register`, `/shelter/pets`, `/shelter/pets/new`, `/shelter/pets/[id]/edit`, `/shelter/applications`, `/shelter/applications/[id]`, `/shelter/visits`, `/shelter/messages`, `/shelter/settings`.
Dev: `/dev/design-system` (404 in production).
Middleware: role guard — adopter routes require `adopter`; `/shelter/*` requires `shelter_staff`; unauthenticated → `/sign-in?next=`; role null → `/welcome`.

### Route handlers
| Method + path | Purpose | Auth |
|---|---|---|
| `GET/POST /api/auth/[...nextauth]` | Auth.js | — |
| `GET /api/threads/[id]/messages?after=` | Poll new messages `{items, nextCursor}` | participant |
| `POST /api/uploads` | multipart photo → `{photoId, urls}` | shelter_staff |
| `GET /api/test/mail?to=` | Latest captured mail | only when `MAIL_DRIVER=capture` |

### Use cases (application layer)
Auth/user: `ChooseRole`, `UpdateAccount`, `UpdateNotificationPrefs`, `DeleteAccount`.
Discovery: `GetMatches`, `BrowsePets`, `GetPetProfile`, `DismissPet`.
Shortlist: `AddToShortlist`, `RemoveFromShortlist`, `ListShortlist`, `ComparePets`.
Adopter: `SaveAdopterProfile`, `GetAdopterProfile`.
Applications: `SubmitApplication`, `WithdrawApplication`, `ListMyApplications`, `GetApplication`, `ReviewApplication` (start review / approve / decline), `CompleteAdoption`, `ListShelterApplications`.
Visits: `PublishVisitSlots`, `DeleteVisitSlot`, `ListOpenSlots`, `BookVisit`, `CancelVisit`, `RecordVisitOutcome`.
Messaging: `SendMessage`, `ListMessages`, `MarkThreadRead`, `ListThreads`.
Notifications: `ListNotifications`, `MarkNotificationsRead`, `NotificationDispatcher` (event handler).
Shelter: `RegisterShelter`, `VerifyShelter`, `UpdateShelter`, `ListShelters`, `GetShelter`, `CreatePet`, `UpdatePet`, `PublishPet`, `ChangePetStatus`, `AddPetPhoto`, `ReorderPetPhotos`, `RemovePetPhoto`.

### Ports
`UserRepository`, `AdopterProfileRepository`, `ShelterRepository`, `PetRepository`, `PetPhotoRepository`, `ShortlistRepository`, `ApplicationRepository`, `VisitRepository`, `ThreadRepository`, `NotificationRepository`, `LocalityRepository`, `UnitOfWork` (transactions), `Mailer`, `FileStorage`, `ImageProcessor`, `EventBus`, `Clock`, `IdGenerator`.

## 12. UI design notes per screen
- **Discover**: as locked prototype. Below "Also a good fit" nothing else (no stats/quotes/bands).
- **Pet profile**: as prototype; "Book a visit only" removed (visits follow an application, FLOW-5).
- **Browse `/pets`**: 4/8 split — filter rail left (sticky), results right as `PetTile`s in a 3-column grid (the one even grid allowed), with the first tile spanning 2 rows when sort = best fit.
- **Shortlist / compare**: list left 5 cols, selected-compare tray right 7 cols; compare table with sticky first column, horizontal scroll on compact.
- **Application detail**: 7/5 — status track + visit + thread left; pet summary + shelter + withdraw right.
- **Adopter profile form**: one question group per step, progress line top, illustration-free; summary sidebar on wide.
- **Shelter shell**: left sidebar (Dashboard, Pets, Applications, Visits, Messages, Settings) on wide; TabBar on compact.
- **Shelter pipeline**: 4 columns, items as rows (not cards): avatar, name, pet, age of request, home summary.
- **Map**: map 8 cols, list 4 cols; compact = full-bleed map with draggable list sheet.
- **Empty/error/404/500 pages**: one sentence + one action, small pet photo, same grid.

## 13. Security, privacy, compliance
- Auth: Auth.js database sessions, `httpOnly`, `secure` in prod, `sameSite=lax`; CSRF via Auth.js + Server Actions origin check.
- Authorization in every use case via `can()`; never trusted from the client. Repos scope queries by actor where relevant.
- Input validation with zod; output escaping by React; messages plain text.
- Uploads: MIME sniffed (`sharp` metadata), max 10 MB, re-encoded to WebP (strips EXIF/GPS), random file names.
- Rate limits (in-DB counters): magic links 5/email/hour, messages 30/user/min, applications 10/user/day.
- PII: adopter profile visible only to the adopter and staff of shelters they applied to (snapshot stored on application). Shelter contact details public. No PII in URLs or analytics.
- Account deletion: deletes user, adopter profile, shortlist, dismissals, notifications, prefs, sessions; applications keep `profile_snapshot` with name replaced by "Former adopter" and `adopter_id` null; messages keep body with `sender_id` null.
- Secrets only in `.env.local` (git-ignored); never logged.
- Headers: CSP (self + Mapbox + Google avatars), `X-Content-Type-Options`, `Referrer-Policy strict-origin-when-cross-origin`, `Permissions-Policy` (geolocation off).
- Legal text placeholders (P-13 gap) must be replaced before public launch.

## 14. Prerequisites
See `.agent/prd/PREREQUISITES.md` (gate passed 2026-12-09). Env vars: `DATABASE_URL`, `TEST_DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_MAPBOX_TOKEN`, `STORAGE_DRIVER`, `UPLOAD_DIR`, `MAIL_DRIVER` (`resend` | `console` | `capture`; default `resend` if key set else `console`; tests force `capture`).

## 15. Milestones

| ID | Scope | Exit criteria |
|---|---|---|
| M1 Foundation | TASK-1 to TASK-3: prerequisites, repo preparation (src test configs via npm scripts), deps, layer skeleton + lint boundaries, DB client + migrations + seed, design system (tokens, icons, primitives, layout, gallery), FLOW-1 | `npm run lint && npx tsc --noEmit && npm test && npm run test:e2e` green; `/dev/design-system` renders all primitives; seeded adopter signs in by magic link in e2e; old screens removed |
| M2 Discover | FLOW-2, FLOW-3 | Guest sees matches for criteria; adopter shortlists and compares; e2e FLOW-2/3 green |
| M3 Apply | FLOW-4, FLOW-5 | Seeded adopter submits an application and books a visit; concurrency test for slot capacity green |
| M4 Shelter | FLOW-7, FLOW-8 | Pending → verified via CLI; pet published with photos appears on Discover; staff moves an application to adopted and other applicants are declined |
| M5 Conversations | FLOW-6 | Message round-trip ≤ 12 s in e2e; every event produces its notification; captured emails asserted |
| M6 Places & account | FLOW-9, FLOW-10 | Map shows verified shelters (list fallback tested); prefs suppress emails; account deletion anonymises applications |
| Final | Full walkthrough | One Playwright spec walks app map end to end on desktop and mobile viewports; axe clean; Lighthouse targets met |

## 16. Backlog / deferred
- Events & News (shelter-posted events with RSVP; news posts).
- Buddy mini-game.
- Sign in with Apple (P-14).
- Online fee payment (Razorpay/Stripe).
- Admin console (verify/suspend shelters, moderate pets, manage users) — permissions already modelled.
- Shelter staff invites (multiple staff per shelter).
- Web push notifications (new `EventBus` handler).
- S3/R2 `FileStorage` adapter for deployment.
- Production scheduling for the email job (`npm run jobs:emails` runs locally; a cron or queue is needed when deployed).
- Real-time messaging via SSE/WebSocket.
- Multi-city expansion, geocoded free-text location, browser geolocation.
- Saved searches / "new match" digests.
- Localisation (Hindi, Kannada).
- Foster programme flag (old register checkbox).

## 17. Assumptions & dependencies
- Launch city Bengaluru; localities seeded; distances via haversine from locality centroid to shelter coordinates.
- INR; fees displayed only.
- English UI; dates `en-IN`, timezone `Asia/Kolkata`.
- Photos: Unsplash stand-ins (licence permits use) until shelters upload; footer credit "Photos: Unsplash" on seed images only.
- Resend sender `onboarding@resend.dev` delivers only to the account owner in dev; production needs a verified domain.
- Neon accessed via WebSocket driver (5432 stalled from the local shell).
- Next.js `src/` layout (default): all code and `src/vitest.config.ts` / `src/playwright.config.ts` live in `src/`; `package.json`, `next.config.ts` and `tsconfig.json` stay beside `src/`, so commands run from that folder. Tests run through `npm test` and `npm run test:e2e`, which point at the src configs. `.agent/PROMPT.md` line 9 ("run `npm run dev` in `src` directory") needs the user's update; the agent does not edit Ralph config.
- Old artefacts superseded and removed by M1: `DESIGN.md` (replaced by `docs/design-system.md`), `design/system/`, `design/prototype/`, `src/data/pets.ts`, old components and splash. `design/directions/index.html` stays as the visual reference.
- WCAG 2.2 AA; latest two versions of Chrome, Safari, Firefox, Edge; iOS Safari 17+.
