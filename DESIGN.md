# Pawdopt — Design

Calm, peaceful, jolly, a little doodly, pet-facing. A pet adoption web app mixing flat 2D doodles with soft 3D depth (tilted floors, perspective, layered shadows).

**Prototype (clickable):** https://claude.ai/artifact/V32EKJ7JKKEyn5Emcd5Rvq
Press Play on *Splash → Login / Register* to walk the full flow; the floating rail links every screen.

**Design system:** https://claude.ai/artifact/15cqkd3utLcSBgBYzG1o2j — source in [design/system/project/](design/system/project/) ([tokens.json](design/system/project/tokens.json) is the source of truth for tokens; [README.md](design/system/project/README.md) is the brand book). The token tables below are a summary; where they differ, `tokens.json` wins.

**Prototype source:** [design/prototype/](design/prototype/) — one `*.dc.html` per screen plus `canvas.json` (board layout). These are design-canvas files: they need the canvas runtime (`support.js`), so they don't open standalone in a browser. Use them as reference markup, styles and sample data.

---

## 1. Brand

### Logo
- Rounded square, off-white background `#F3EEE4` (not pure white), hairline `#E2DACB`.
- Charcoal paw `#2D2C31` (not pure black) centred: 4 toes + main pad.
- Pink toe beans `#E9A3AA` inside every toe and the main pad, like a black cat's paw.
- Wordmark: `pawdopt`, lowercase, Fredoka 700.
- Shown on splash (hero), login, register, and atop the rail on every app screen.

```svg
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect x="2" y="2" width="96" height="96" rx="28" fill="#F3EEE4" stroke="#E2DACB" stroke-width="1.5"/>
  <ellipse cx="29" cy="44" rx="8" ry="10.5" transform="rotate(-22 29 44)" fill="#2D2C31"/>
  <ellipse cx="42.5" cy="31" rx="8" ry="10.5" transform="rotate(-6 42.5 31)" fill="#2D2C31"/>
  <ellipse cx="57.5" cy="31" rx="8" ry="10.5" transform="rotate(6 57.5 31)" fill="#2D2C31"/>
  <ellipse cx="71" cy="44" rx="8" ry="10.5" transform="rotate(22 71 44)" fill="#2D2C31"/>
  <path d="M50 49c12 0 24 12 24 22c0 8-8 12-16 10c-4-1-6-2-8-2s-4 1-8 2c-8 2-16-2-16-10c0-10 12-22 24-22z" fill="#2D2C31"/>
  <ellipse cx="29.6" cy="46" rx="3.6" ry="4.6" transform="rotate(-22 29.6 46)" fill="#E9A3AA"/>
  <ellipse cx="42.8" cy="33" rx="3.6" ry="4.6" transform="rotate(-6 42.8 33)" fill="#E9A3AA"/>
  <ellipse cx="57.2" cy="33" rx="3.6" ry="4.6" transform="rotate(6 57.2 33)" fill="#E9A3AA"/>
  <ellipse cx="70.4" cy="46" rx="3.6" ry="4.6" transform="rotate(22 70.4 46)" fill="#E9A3AA"/>
  <path d="M50 58c7 0 13 6 13 11c0 4-4 6-8 5c-2-.5-3.5-1-5-1s-3 .5-5 1c-4 1-8-1-8-5c0-5 6-11 13-11z" fill="#E9A3AA"/>
</svg>
```

### Voice
Warm, short, a little playful. Examples: "Every paw deserves a porch.", "Join the pack", "No paws match yet".

---

## 2. Tokens

> Summary only. Source of truth: `design/system/project/tokens.json` (all lengths in rem).

### Colour
| Token | Hex | Use |
|---|---|---|
| `bg` | `#F6F1E7` | Page background (cream) |
| `surface` | `#FFFDF8` | Cards, rail, inputs container |
| `field` | `#FBF8F2` | Input fill |
| `line` | `#E2DACB` | Borders, dashed dividers |
| `muted-bg` | `#EFE7DA` / `#F0EADF` | Segmented controls, chips, hover |
| `ink` | `#2B2A2F` | Text, primary buttons, active rail item |
| `paw` | `#2D2C31` | Logo paw, black cat |
| `text-muted` | `#5B5A60` | Secondary text |
| `bean` | `#E9A3AA` | Toe beans, hearts, blush, accents |
| `sage` | `#CFE3C2` / `#DCE8D6` | Parks, auth panel, featured event |
| `peach` | `#F7DCC8` | Hero banner, shelters |
| `sky` | `#D7E5EE` | Vets, Buddy room |
| `butter` | `#F4E8C1` | Stores/cafés |
| `lilac` | `#EADFF0` | Profile banner |
| `danger` | `#A6414D` | Log out |
| `unread` | `#D9737E` | Unread dot |

Pastel tints are backgrounds only; text on them is always `ink`.

### Type
- Headings: **Fredoka** 600/700. `heading-page` 2.375rem (screens), `heading-hero` 2.875rem (auth), `display-wordmark` 4rem (splash), each with a `fluid-*` clamp() twin for small screens.
- Body/UI: **Nunito** 400–800. Body 0.9375–1.125rem, labels 0.8125–0.875rem bold.

### Shape & depth
- Radii are named by what they round: `radius-input` 1rem, `radius-cta` 1.125rem, `radius-list-card` 1.625rem, `radius-card` 1.75rem, `radius-hero` 2.25rem, `radius-pill`.
- Shadows: soft drop `0 16px 30px -24px rgba(43,42,47,.45)`.
- Primary button: `ink` fill, cream text, hard bottom shadow `0 5px 0 #000` (chunky, toy-like).
- Doodles: thin stroke (2px, `ink` at ~13–16% opacity) squiggles, stars, circles, dashed paths in section backgrounds.

### Motion
- Splash logo: pop-in (scale + slight rotate, overshoot) then gentle 3D float.
- Logo "fly-in" from centre to corner when splash hands off to auth.
- Cards: hover tilt `perspective(50rem) rotateX(5deg) translateY(-0.5rem)`.
- Buddy: breathing idle, tail wag, hop on each action, floating speech word.
- All looping motion off under `prefers-reduced-motion`.

---

## 3. Layout

- Responsive web app. All layout and type in `rem` (1rem = 16px root), fluid `clamp()` tokens for page titles and padding, breakpoints `bp-compact` 47.5rem / `bp-medium` 64rem / `bp-wide` 80rem. Content max width `size-content-max` (71.25rem). Only borders and shadows stay in px. Full rules: design system README › Responsive units.
- **Floating rail**: vertical pill on the left (`size-rail` 5.25rem, `background-card`, `radius-rail`, `shadow-floating`). Logo on top, then Home · Search · Map · News · Alerts · Buddy · Settings. Active item = `ink` pill with cream icon/label. Below `bp-compact` it becomes an icon-only horizontal bar above content.
- Icons: 2px stroke line icons, rounded caps. No emoji.

---

## 4. Screens

| # | Screen | Prototype board | Key content & behaviour |
|---|---|---|---|
| 1 | Splash | `Main` | Hero logo, wordmark, tagline, paw-step loader. Auto-advances to Login after ~2.6s; "Skip" link. |
| 2 | Login / Register | `Main` | Left: sage panel with logo, headline, doodled dog + black cat on a 3D floor. Right: card with Log in / Register tabs, labelled fields, primary CTA to Home. Register adds name + "open to fostering" checkbox. |
| 3 | Home | `Home` | Greeting, search shortcut, Adoption Day hero banner with 3D pup, filter chips (All/Dogs/Cats/Seniors), grid of available pets (illustrated portrait, badge, save heart, name, breed/age, distance, shelter). |
| 4 | Search | `Search` | Large search field (live filter), popular queries, filter panel (species segmented, size pills, lifestyle switches), result list, empty state. |
| 5 | Map | `Map` | Category chips (Shelters/Vets/Parks/Cafés & stores), place list, 3D tilted map with upright custom pins (colour + icon per category), "you are here" pulse, zoom/recenter, selected-place card with Directions. |
| 6 | News & events | `News` | Tabs (All/Events/News), featured event card with RSVP, event list with date tiles + RSVP toggles, blog cards. |
| 7 | Notifications | `Notifications` | Unread count, Mark all read, filter tabs, typed notifications (Adoption, Match, Event, Buddy) with unread dots; side cards for application progress and quiet hours. |
| 8 | Settings | `Settings` | Profile banner (avatar, name, badges), profile info form, preference switches, account links, Log out. |
| 9 | Buddy (game) | `Buddy` | Virtual pup "Nugget" in an isometric room. Actions Feed/Play/Nap/Bath change Fullness/Happiness/Energy/Cleanliness; stats slowly decay; mood drives face; XP + levels; daily quests; bandana colour picker. |

### Pet illustrations
Pets are drawn, not photographed: round head, floppy ears (dogs) or triangle ears with pink inner (cats), blush cheeks, small pedestal shadow. Coat/ear colours vary per pet. Real builds can swap in shelter photos inside the same tinted portrait frame.

---

## 5. Build notes

- **Map**: the prototype map is a styled mock (the design canvas blocks network). Production: Mapbox GL JS, free tier, custom style matching the palette (land `#EEF0E4`, water `#BFD8E6`, parks `#CFE3C2`, roads `#FFFDF8`), pitch ~45–60°, HTML markers reusing the pin design.
- **3D**: done with CSS perspective/transforms in the prototype. Three.js (or similar) is optional for the Buddy room if richer 3D is wanted.
- **Accessibility**: real `<button>`/`<a>`, labelled inputs, `aria-pressed`/`role="switch"` on toggles, `aria-label` on icon buttons, text contrast ≥ 4.5:1.
- Sample content (pets, shelters, events, user "Mira Sen") is placeholder.
