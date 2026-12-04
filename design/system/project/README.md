# pawdopt

Calm, peaceful, jolly, and a little doodly. Pawdopt is a pet adoption web app that faces the pets first. Flat 2D doodles sit on soft 3D depth: tilted floors, perspective and drop shadows.

Built from the Pawdopt prototype (splash, login/register, home, search, map, news & events, notifications, settings, Buddy game). Every value here is taken from that prototype.

## How to use this system

- Read tokens by name from `tokens.json`. In CSS each token is `var(--<name>)`, for example `var(--background-card)`, `var(--space-6)`, `var(--radius-card)`.
- Type styles are classes named after the style: `.heading-page`, `.body`, `.label-button`.
- Never hard-code a colour, size, gap or radius that has a token.
- Fonts are Google-hosted. Load them with:
  `https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&display=swap`

## Responsive units

Pawdopt is responsive, so sizes are **relative**, not fixed pixels.

- **`rem` everywhere for layout and type.** `1rem` = the root font size (16px by default). Spacing, radii, font sizes, icon and component sizes are all `rem`, so the whole UI scales when a person changes their browser text size. Pixel values in usage notes are only the equivalent at a 16px root.
- **Unitless line heights** (`1.2`, `1.5`), so leading follows the font size.
- **`em` letter spacing** (`-0.016em`, `0.06em`), so tracking follows the font size.
- **Fluid tokens (`fluid-*`)** use `clamp(min, preferred, max)` to grow smoothly with the viewport between a phone value and the desktop value. Use them for screen titles, hero type, page padding and section gaps:
  `font-size: var(--fluid-heading-page)`, `padding: var(--fluid-space-page-edge)`.
  The fixed `heading-*` and `space-*` tokens are the desktop end of those ranges.
- **Intrinsic layouts first.** Grids use `repeat(auto-fill, minmax(var(--fluid-card-min), 1fr))`; rows use `flex-wrap`; text columns use `max-width` in `rem`; widths use `min(100%, …)`. Media queries are the last resort.
- **Breakpoints (`bp-*`)** are in `rem` so they follow text zoom: `bp-compact` 47.5rem, `bp-medium` 64rem, `bp-wide` 80rem. CSS variables can't go inside `@media`, so write the value: `@media (max-width: 47.5rem)`.
- **What stays in px:** border widths (`border-width-*`) and shadows (`shadow-*`). Hairlines must stay crisp at any zoom and shadows are visual, not layout. Percentages are fine for shapes (`radius-round` 50%).

| At | Rail | Side panels | Card grid | Page edge |
|---|---|---|---|---|
| < `bp-compact` | Horizontal bar on top, icons only | Stack under content | 1 column | 1rem |
| `bp-compact`–`bp-medium` | Floating vertical rail | Stack under content | 2 columns | 1–1.5rem (fluid) |
| ≥ `bp-medium` | Floating vertical rail | Beside content | 3–4 columns | 1.5rem |
| ≥ `bp-wide` | Floating vertical rail | Beside content | 4 columns, capped at `size-content-max` | 1.5rem |

## Content fundamentals

Voice: warm, short, a bit playful. Talk to the person, never about "users". Let the pets be the heroes.

- Headlines are short and kind: "Who's coming home?", "Someone's been waiting for you.", "Join the pack".
- Tagline: "Every paw deserves a porch."
- Empty and error states reassure, then say what to do: "No paws match yet. Loosen a filter or try a broader word."
- Buttons are verbs: "Log in", "Create account", "See the event", "Directions". Toggled states confirm: "Going ✓", "Saved ✓".
- Sentence case everywhere. The brand name is lowercase in the wordmark (`pawdopt`) and "Pawdopt" in running text.
- No exclamation-mark spam, no emoji in UI copy.

## Visual foundations

### Colour
- The page is cream (`background-page`), cards are near-white (`background-card`). Nothing is pure white or pure black.
- Ink is soft charcoal (`text-primary`); the brand charcoal (`surface-dark`, `logo-paw`) matches the logo paw.
- The one warm accent is the pink toe bean (`logo-bean` / `accent-bean`): saved hearts, blush, progress on dark.
- Pastel tints (`tint-*`) fill large calm areas: hero banners, portraits, category tiles. Text on a tint is always `text-primary` or its `text-on-<tint>` partner, never muted grey.
- Each place type has a fixed tint: shelter = `pin-shelter` (peach), vet = `pin-vet` (sky), park = `pin-park` (sage), café/store = `pin-store` (butter).
- `status-unread` is for dots only; never for text.

### Typography
- **Fredoka** (`display` family) for headings: rounded, friendly. Weight 600; 700 only for the wordmark.
- **Nunito** (`body` family) for everything else. Labels and buttons go bold (700–800).
- Scale (rem): `display-wordmark` 4 › `heading-hero` 2.875 › `heading-page` 2.375 › `heading-feature` 2.125 › `heading-title` 1.875 › `heading-section` 1.625 › `heading-panel` 1.375 › `heading-card` 1.3125 › `heading-aside` 1.25 › `heading-item` 1.125; text `body-large` 1.125 › `body` 1 › `body-small` 0.875, with `label` 0.875, `label-button` 0.9375, `label-badge` 0.8125, `label-tag` 0.75, `caption-eyebrow` 0.75 (caps, tracked), `caption-nav` 0.6875.
- The four biggest headings have fluid twins (`fluid-display-wordmark`, `fluid-heading-hero`, `fluid-heading-page`, `fluid-heading-feature`) for small screens.

### Space and layout
- Screen = floating rail + content column. Outer padding `fluid-space-page-edge`; rail-to-content gap `space-6`; content max width `size-content-max`.
- Sections stack with `fluid-space-section-gap`; cards grid with `space-grid-gap`; chips with `space-chip-gap`.
- Below `bp-compact` the rail becomes a horizontal bar above the content (see Responsive units).

### Shape
- Everything is rounded and soft, and radii are named for what they round: inputs and buttons `radius-input`, auth CTA `radius-cta`, portraits `radius-portrait`, list rows `radius-list-card`, cards `radius-card`, side panels `radius-panel`, hero areas `radius-hero`, the rail `radius-rail`, chips and switches `radius-pill`.
- The logo tile's corner is 28% of its side, the same ratio as `radius-card` on a 100-unit tile.

### Borders
- Borders are rare; shadows and tints separate things.
- Inputs and outline chips: `border-width-default` in `border-soft` (inputs) or `border-strong` (chips).
- Dashed lines (`border-divider-dashed`, `border-empty-dashed`) carry the doodle feel into dividers and empty states.
- Focus: `focus-ring` with `focus-ring-offset` on every interactive element.

### Depth (the "3D")
- Resting cards: `shadow-card`. On hover they tilt: `perspective(800px) rotateX(5deg) translateY(-8px)` with `shadow-card-hover`.
- Floating chrome (rail): `shadow-floating`. Modal-ish cards: `shadow-raised`.
- Primary buttons stand on a hard ledge, `shadow-button-ledge`, like a toy block. Pressing drops them 3px.
- Illustrations stand on a flattened ellipse (`tint-*-deep` or charcoal at `opacity-floor`) rotated `rotateX(60deg)`, with `shadow-illustration` as a drop-shadow.
- Maps and the Buddy room are tilted planes (`rotateX(46–62deg)`); pins and characters are counter-rotated so they stand upright.

### Doodles
- Thin 2px round-cap strokes in `text-primary` at `opacity-doodle`: dashed squiggles, five-point stars, small circles, little arcs.
- 3–7 per large section, in corners and empty space, never behind text.

### Motion
- Gentle and springy. Entrances 0.6–0.9s with a soft overshoot; hovers 0.2–0.35s ease-out.
- Splash: logo pops in (scale 0.3 → 1.08 → 1, slight rotate) then floats in 3D; on hand-off the logo flies to the auth corner.
- Loops (float, bob, breathe, tail wag) are slow (3–5s) and stop under `prefers-reduced-motion`.

## Iconography
- 24×24 line icons, 1.9–2px stroke, round caps and joins, `currentColor`. Sizes `size-icon-sm` / `size-icon-md` / `size-icon-lg`.
- Icon-only buttons need an `aria-label` and at least `size-touch`.
- No emoji as icons.

## Illustration
- Pets are drawn, not photographed: round head, floppy ears (dogs) or triangle ears with pink inners (cats), dot eyes with a white glint, blush cheeks at `opacity-blush`.
- Coats come from `illo-fur-*`; muzzle `illo-muzzle`; noses and eyes `text-primary`.
- When real photos arrive, keep the tinted portrait frame (`radius-portrait`, a `tint-*` background).

## Logo
- Off-white tile (`logo-tile`) with a hairline (`border-soft`), charcoal paw (`logo-paw`), pink toe beans (`logo-bean`), like a black cat's paw.
- Sizes: rail `size-logo-rail`, auth `size-logo-auth`, splash `size-logo-hero`.
- Wordmark `pawdopt` in `display-wordmark`, always lowercase, beside or under the tile.
- Don't recolour the paw, remove the beans, or put the tile on pure white.

## Accessibility
- Text contrast ≥ 4.5:1; `text-muted` on `background-page` passes.
- Real `<button>` and `<a>`; switches use `role="switch"` + `aria-checked`; toggles use `aria-pressed`.
- Every input has a visible label.

## Components

Logo · Doodles · Button · Chip (filter chips, segmented tabs, badges) · TextField (inputs, search bar) · Switch · PetCard · HeroBanner · ListRow (notifications, events, results) · Rail · MapPin (pins and map plane) · ProgressBar · GameAction · EmptyState. Each has guidelines and a live preview built only from tokens.
