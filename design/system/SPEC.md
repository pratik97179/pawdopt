# Pawdopt design system: specification

Status: **proposed, revision 3.** No application code changes until this spec is approved.
Branch: `refactor/design-system`. Stack: Next 15.5, React 19.1, CSS Modules, no motion library.

Skills consulted:
- `frontend-design` (Anthropic): visual direction.
- `vercel-react-best-practices` and `vercel-composition-patterns` (Vercel): React performance and component architecture.
- `emil-design-eng` and `review-animations` (Emil Kowalski): motion craft and animation review.
- `frontend-ui-engineering` (`addyosmani/agent-skills`) and `accessibility` (`addyosmani/web-quality-skills`): production UI quality and accessibility.

The last three were installed for this revision from their official repositories. They are recorded in `skills-lock.json`.

---

## 1. Goals and non-goals

**Goals**
- Generic UI never depends on pet or domain code.
- Wrong values are hard to write: props accept only typed token names, and components expose no raw style escape hatches.
- Motion is a system of its own with tokens, declarative primitives, ownership rules and a budget.
- Every exported component and motion primitive is specified in a living gallery.
- The current look is kept. This is an architecture change, not a visual redesign.

**Non-goals (for now)**
- Dark theme. The semantic tier makes it possible later, but it is not built.
- A published package or Figma library.
- A redesign of brand colour or type.

**Banned layouts (strict)**
- No generic card compositions: never a card holding a row or column of smaller cards, and never tiles stacked as icon, title, then caption.
- No rows of invisible cards and no clusters of pills.
- No segmented controls inside a floating tray used as page navigation or category switching.
- Every new screen starts from the brand's own objects: photo prints, the map, type set large, the serif sentence. It does not start from a box-and-grid template.

---

## 2. What revision 1 got wrong

| Revision 1 | Problem | Revision 2 |
|---|---|---|
| One `Burst` that picks a photo or word look from the data | Merges two semantic jobs to reduce component count. It hides behaviour behind data shape: adding a photo to a sentence option would silently change its UI. | Two semantic compositions, `SentenceChoice` and `FacetChoice`, built on one shared internal `burst` kit (§6.4). |
| `Action` that becomes round when given only an icon | Mode switch by prop absence, which is a hidden boolean. | Explicit variants `Action` and `IconAction`, sharing one stylesheet and press behaviour. |
| `Field` context required for wiring | Hides relationships that explicit props make clearer. | No context. Controls accept `id`, `aria-describedby` and `aria-invalid` directly; `Field` fills them by cloning its one control, which keeps it server-safe. |
| Raw `rem` banned everywhere | Bans legitimate component geometry. | Literals live only in component token declarations (`--facet-bubble-size: 4.5rem`) at the top of a module. This is a convention, not a tool. |
| Single z-index ladder for overlays | Overlays don't need z-index where the top layer is available. | Overlays use the native top layer (`<dialog>`, `popover`) where supported, and a named fallback layer elsewhere (§8). The depth ladder covers in-flow chrome. |
| Motion as "one module of helpers" | No ownership, cancellation, interruption or budget. `springWidth` animates `width` on every change. | A dedicated motion architecture (§7) with a declarative component API. |
| Layers: system, pets, features | Too coarse. Behaviour hooks and visual primitives were mixed together. | Five layers with enforced import direction (§3). |

---

## 3. Layers and boundaries

```
src/ui/
  system/
    foundations/   tokens, motion engine, behaviours, a11y utilities
    primitives/    smallest visual building blocks
    compositions/  primitives + behaviours forming one interaction
  pets/            domain components: know about pets, built from system parts
  features/        application patterns: screens, flows, page templates
src/app/           routes: data loading and composing features
```

| Layer | May import | Must not import | Examples |
|---|---|---|---|
| foundations | nothing in `ui` | primitives and up, `domain`, `application` | tokens, `motion/*`, `useControllable`, `useRovingFocus`, `useDismiss`, `VisuallyHidden`, `LiveRegion` |
| primitives | foundations | compositions and up, domain | `Text`, `Icon`, `Stack`, `Row`, `Grid`, `Surface`, `Action`, `IconAction`, `TextInput`, `Checkbox`, `Switch`, `Range`, `Badge`, `Avatar`, `Photo`, `Spinner`, `Placeholder` |
| compositions | foundations, primitives | pets, features, domain | `Field`, `Segments`, `ChipSet`, `TileSet`, `Dropdown`, `SentenceChoice`, `FacetChoice`, `Dialog`, `Sheet`, `Popover`, `Lightbox`, `Toaster`, `PrintStack`, `EmptyState` |
| pets | system, `domain` types | features, `application` use cases, `infrastructure` | `PetPrint`, `MatchDeck`, `CriteriaSentence`, `FitMeter`, `DistanceDial` |
| features | everything above, `application` DTOs | `infrastructure` | `FilterBar`, `DiscoverHero`, `ApplyPanel`, `BrowseLayout` |

**Enforcement:** by structure and convention during this migration.
- Each layer is a directory with a README stating what it may import.
- An ESLint `no-restricted-imports` rule is the natural follow-up. It is **deferred**: this migration adds no verification tooling.

**Ownership**
- `system/*` is owned by the design system: the user and Claude, through this spec.
- `pets/*` and `features/*` are owned by the feature that introduced them.
- A domain component moves down into `compositions` only when a second, non-pet use exists, with its domain types removed.

---

## 4. API conventions

1. **Variants are named by axis, never by look.** The axes are `emphasis`, `intent`, `size`, `tone` and `density`, with at most 5 values each. `variant="orange"` is never allowed.
2. **Booleans are for real binary states only:** `disabled`, `required`, `multiple`, `pending`. Never use a boolean to switch modes. A different mode is a different component (Vercel `architecture-avoid-boolean-props`, `patterns-explicit-variants`).
3. **Slots:**
   - Structural regions are compound parts: `Dialog.Title`, `Dialog.Body`, `Dialog.Actions`.
   - A single piece of supporting content is a named prop: `icon`, `hint`, `badge`.
   - Use `children` over render props.
4. **Controlled and uncontrolled:** every stateful component accepts `value` + `onValueChange` or `defaultValue`. Open state uses `open` + `onOpenChange` or `defaultOpen`. Binary controls use `checked` + `onCheckedChange` or `defaultChecked`, because a checkbox's native `value` is the string it submits.
   - Drawn controls (`Range`, the compositions) keep their state through the shared `useControllable` (foundations).
   - Native controls (`TextInput`, `TextArea`, `Checkbox`, `Switch`) leave the state to the element, which already supports both modes; they only add the value callback, and only when one is passed, so they stay usable from Server Components.
5. **Callbacks:**
   - Value controls emit values, never DOM events: `onValueChange(value)`.
   - Continuous controls separate preview from commit: `onValueChange` while dragging, `onValueCommit` on release.
   - Native handlers (`onClick`, `onFocus`) pass through unchanged.
   - `onValueChange` is used instead of `onChange` so it never collides with the native `onChange` on spread props.
6. **Polymorphism:**
   - No open-ended `as` prop.
   - `Text`, `Stack`, `Row` and `Surface` accept a closed element union (`"p" | "span" | "h1"…`, `"div" | "section" | "ul"…`).
   - `Action` renders `next/link` when given `href`, otherwise a `<button>`.
   - `ref` is a normal prop (React 19). No `forwardRef`.
7. **Context is optional.** Compound parts read context. Leaf controls always also accept explicit props. Context values follow `{ state, actions, meta }` (Vercel `state-context-interface`).
8. **Server-first:** primitives without interaction are Server Components. `"use client"` only goes on interactive leaves. No effect when an event handler or derived value works.
9. **Styling:**
   - Variants and states go in data attributes the component sets (`data-emphasis`, `data-open`, `data-invalid`). No class-name concatenation.
   - No outer margin on a component root. Parents place children.
   - One global `:focus-visible` ring, never restyled per component.
   - Hover effects are gated by `@media (hover: hover) and (pointer: fine)`.
10. **Naming:**
    - Components are role nouns: `Segments`, `FacetChoice`, `PetPrint`.
    - Hooks are `useVerb` or `useNoun`.
    - Never use colour or shape words (`surfacePink`, `RoundButton`), and never `Custom*`, `Base*`, `Generic*` or `*Wrapper`.
    - Tokens follow `{category}-{role}-{variant}-{state}`.
11. **Files:** each component gets its own folder:
    ```
    FacetChoice/
      FacetChoice.tsx
      FacetChoice.module.css
      FacetChoice.showcase.tsx
    ```
    Each file is 300 lines or fewer. There are no barrel files; import components directly (Vercel `bundle-barrel-imports`).
12. **Lifecycle:** proposed → stable → deprecated. A deprecated export carries a `@deprecated` JSDoc pointing to its replacement and is removed in the next migration step.

---

## 5. Tokens

**Source:** `tokens.json` (W3C-style), with two tiers plus component tokens.
- **Primitive:** raw values, private. Only semantic tokens may reference them.
- **Semantic:** role aliases. Components use only these.
- **Component:** declared at the top of a module and aliasing semantic tokens. Raw literals are allowed only here.

**Build:** `npm run tokens` generates:
- `tokens.css`: custom properties.
- `tokens.ts`: typed constants plus literal unions (`Space`, `Tone`, `TextRole`, `Depth`, `Duration`, `Spring`). Props are typed against these, so `gap="grop"` fails typecheck.
- Spring tokens compiled into `linear()` easing strings (§7.2).

### 5.1 Colour
Primitives are named by material: `paper-50…200`, `ink-400…900`, `ember-100/500/800`, `moss-100/700`, `brick-100/700`, `dusk-a0/a78`.

| Semantic | Role |
|---|---|
| `color-canvas` | page background |
| `color-card` | lifted container |
| `color-well`, `color-well-deep` | recessed areas, resting controls |
| `color-veil` | scrim behind overlays and photo captions |
| `color-ink`, `-ink-soft`, `-ink-quiet`, `-ink-faint` | text, strongest to weakest |
| `color-ink-deep` | hover of ink fills |
| `color-ink-inverse` | text on strong fills |
| `color-line`, `color-line-firm` | hairlines, control outlines |
| `color-accent`, `-accent-wash`, `-accent-ink` | brand emphasis: fill, tint, text-safe |
| `color-positive`, `-positive-wash` | success |
| `color-critical`, `-critical-wash` | errors, destructive |
| `color-focus` | the one focus-ring colour |

**Decision:**
- Structural roles get expressive names: `canvas`, `well`, `veil`, `ink`.
- Intent roles get conventional names (`accent`, `positive`, `critical`). A newcomer must be able to guess what they mean from the name.

**Contract:** `accent` is for fills and large text only. Body-size accent text uses `accent-ink`. Every documented text/background pair meets AA (§9).

### 5.2 Typography
- **Faces by voice:** `face-voice` (Bricolage), `face-play` (Fredoka), `face-story` (Instrument Serif).
- **Roles:** `hero`, `sentence`, `title`, `heading`, `subheading`, `body`, `note`, `caption`, `figure`. Each role bundles family, size (fluid where needed), line height, weight, tracking and numeric settings.
- Roles are used only through `<Text role>` or the `text-{role}` mixin class.
- `size-measure` (about 68ch) caps line length.

### 5.3 Space: primitive scale plus semantic aliases
**Primitive scale** (kept): `space-1` … `space-16` in 0.25rem steps, 0.25rem to 4rem. It is the full vocabulary, so exact geometry never has to be faked or snapped.

**Semantic aliases**, named by relationship. Layout primitives and components use these by default:

| Alias | Use | Points to |
|---|---|---|
| `space-hug` | parts of one thing | `space-1` |
| `space-near` | inside a control | `space-2` |
| `space-group` | siblings | `space-3` |
| `space-cluster` | groups in a block | `space-4` |
| `space-block` | blocks in a section | `space-6` |
| `space-zone` | regions | `space-10` |
| `space-section` | page sections | clamp(`space-12`, 6vw, 5rem) |
| `space-edge` | page gutters | clamp(`space-8`, 5vw, `space-16`) |

Rules:
- Reach for an alias first. Use a primitive step only for component geometry that has no relationship meaning (an optical offset, a bubble inset), and do it inside a component token.
- `gap` props on layout primitives accept both unions (`Space | SpaceStep`), so nothing is snapped and current layouts keep their values.

### 5.4 Sizing
- **Controls:** `size-control-compact` 2.25rem, `size-control` 3rem, `size-control-large` 3.5rem.
- **Hit area:** `size-target-min` 2.75rem (44px), the minimum hit area. Smaller visuals extend their hit area with an inset pseudo-element.
- **Icons:** `size-icon-small`, `size-icon`, `size-icon-large`.
- **Containers:** `size-measure`, `size-content` (narrow column), `size-page` (120rem wrap).

### 5.5 Shape and borders
- **Corners:** `round-control`, `round-card`, `round-print` (photo prints and the deck), `round-pill`.
- **Border widths:** `border-hairline` (1px), `border-ring` (2px focus), `border-emphasis` (2px selected).
- These widths are the only px values in the system.

### 5.6 Elevation
- **Shadows:** `shadow-rest`, `shadow-float`, `shadow-pop`, all from `ink` alpha primitives with no inline rgba.
- **Depth for in-flow chrome:** `depth-ground` 0, `depth-lifted` 10, `depth-chrome` 20, `depth-notice` 30.
- `depth-overlay` 40 is the fallback layer for overlays only when the top layer is unavailable (§8).
- Dialogs, sheets, popovers, bursts and lightboxes use the native **top layer** where supported, so they normally need no z-index. That removes today's competing 190/200 values.

### 5.7 Breakpoints and containers
- **Viewport breakpoints:** `bp-compact` 47.5rem, `bp-medium` 64rem, `bp-wide` 80rem. The stray `48rem` and `100rem` queries are snapped to these.
- **Container queries:** components that live in varied widths (PetPrint, FacetChoice panel, ApplyPanel) respond to their container (`container-type: inline-size`) instead of the viewport. Named containers: `card`, `panel`, `column`.
- **Trade-off:** CSS custom properties cannot be used inside `@media` or `@container` conditions, and `@custom-media` needs a PostCSS plugin. Query conditions therefore use the literal breakpoint values, which are listed in one table in `tokens.json` and in the generated `tokens.ts`. No new dependency.

---

## 6. Components (representative APIs)

### 6.1 Layout primitives
```tsx
<Stack gap="block" as="section">…</Stack>
<Row gap="group" align="center" wrap>…</Row>
<Grid min="16rem" gap="block">…</Grid>          // auto-fit columns
<Surface tone="card" round="card" elevation="float" padding="block">…</Surface>
<Text role="title" as="h1" tone="ink">Meet Sheru</Text>
```
All of these are Server Components. Spacing between siblings comes only from layout primitives.
- Token-valued props (`gap`, `tone`, `round`, `elevation`, `padding`) become CSS custom properties on the element; variants become data attributes.
- `Text` picks its element from the role (`hero` and `title` are `h1`, `heading` `h2`, `subheading` `h3`, `caption` and `figure` `span`, the rest `p`); `as` overrides it, so heading levels stay a document decision.
- `className` on these is for placement by the parent only (a grid area, a sticky offset), never for look.

### 6.2 Actions
```tsx
<Action emphasis="primary" size="large" href="/pets">Browse pets</Action>
<Action emphasis="secondary" intent="critical" pending={saving} onClick={remove}>Remove</Action>
<IconAction icon="share" label="Share Sheru" emphasis="quiet" />
```
| Axis | Values | Default |
|---|---|---|
| `emphasis` | `primary` (ink fill), `secondary` (well fill), `raised` (card fill with `shadow-float`, for controls floating over content), `quiet` (no fill) | `primary` for `Action`, `quiet` for `IconAction` |
| `intent` | `neutral`, `critical` | `neutral` |
| `size` | `regular`, `large` | `regular`. `Action`: `size-control` / `size-control-large` tall. `IconAction`: `size-target-min` / `size-control` square. |
| `fit` (`Action` only) | `content`, `fill` (the parent's width) | `content` |

- `icon` is a leading icon on `Action`, and the only content of `IconAction`, whose `label` is required.
- `pending` shows a `Spinner`, sets `aria-busy` and ignores presses. The label stays (hidden) for width stability and the button keeps focus; a pending submit button turns into `type="button"`, so a second press cannot resubmit. A disabled or pending link drops its `href`.
- Press feedback is `scale(var(--motion-scale-press))` on `:active`, with the `snappy` spring.
- Both share `Action/Action.module.css`. Each emphasis sets component tokens (`--action-fill`, `--action-fill-hover`, `--action-ink`, `--action-shadow`); a pattern restyles an action by overriding those tokens, never its rules. Variant rules are wrapped in `:where()` (one class of specificity), so a pattern's override such as `.pass button { --action-fill-hover: … }` always wins.
- Neither needs `"use client"`: they attach no handler of their own.
- The deck's pass and like buttons are `IconAction emphasis="raised" size="large"`. `MatchDeck` (pets layer) sets their `--action-fill-hover` and its own lift and icon colours.

### 6.3 Inputs and Field
```tsx
<Field label="Your name" hint="As on your ID" error={errors.name}>
  <TextInput name="name" autoComplete="name" />
</Field>

<TextInput id="q" aria-label="Search areas" />     // explicit, no Field needed

<Range label="Distance" min={0} max={30} step={1}
       format={(km) => `${km} km`}
       value={km} onValueChange={preview} onValueCommit={apply} />
```
`Range` is the stretchy slider (formerly `RadiusSlider`) with domain units removed.
- A native `<input type="range">` underneath carries keyboard, form and assistive-tech support. It takes no pointer events; the drawn track handles the drag and focuses the input.
- `marks` draws ticks and `labels` writes values under the track (first left-aligned, last right-aligned, the rest centred), both through `format`.
- Each key press is a change and a commit at once.
- The search-radius settings (0 to 30 km, ticks and labels) live once in `features/browse/radiusRange.ts`.

`Field` (compositions) gives its one child control an id (keeping one it has), points `aria-describedby` at the note and sets `aria-invalid` on error; the error replaces the hint, as in `Checkbox`. It has no counter: native `maxLength` limits length, and no screen shows a count.

`TextInput` and `TextArea` are the native controls with the system look; `Checkbox` and `Switch` are native checkboxes (the switch with `role="switch"`) that carry their own label, hint and error.

### 6.4 Choices
All choice compositions share one data contract and one selection behaviour:
```ts
type Choice<V extends string> = Readonly<{
  value: V; label: string; hint?: string; icon?: IconName; disabled?: boolean;
}>;
// single:   value: V | null      onValueChange(v: V | null)
// multiple: value: readonly V[]  onValueChange(v: readonly V[])
```

| Composition | Semantic job | ARIA pattern |
|---|---|---|
| `Segments` | 2–4 exclusive modes, always visible | radiogroup, roving focus |
| `ChipSet` | scannable tags, single or multiple | radiogroup or group of `aria-pressed` |
| `TileSet` | options that need a hint line | radiogroup |
| `Dropdown` | long lists | native `<select>` |
| `SentenceChoice` | a word slot inside a sentence, opens a halo of word bubbles | button + `aria-expanded`, listbox |
| `FacetChoice` | a filter facet with photo previews and counts, single or multiple, clearable | button + `aria-expanded`, listbox (`aria-multiselectable`) |

```tsx
<FacetChoice
  label="Age" question="How old?" clearLabel="Any age"
  choices={ages}                        // Choice & { photo?: string }, count as `hint`
  value={age} onValueChange={setAge}    // multiple: value is a list
  status={<>Showing <b>12 pets</b></>}
/>

<FacetChoice label="Distance" question="How far?" clearLabel="Any distance"
  summary={km === null ? null : `${km} km`} onClear={clearKm}>
  <DistanceDial … />                    // custom content owns its value
</FacetChoice>
```

**Shared internal kit** (`compositions/burst/`, not exported outside compositions):
- `BurstLayer`: top-layer `popover`, halo, ghost of the trigger.
- `useBurst`: open/close policy over the behaviours (`useTopLayer`, `useDismiss`, `useFocusScope`). Each pattern adds `useRovingFocus` on its options and `useAnchor` for its stand-in and panel.
- The motion presets `scatter` / `gather` (§7.5).

`SentenceChoice` and `FacetChoice` each keep their own semantic API.

Notes on the delivered set:
- `Choice<V>` lives in `compositions/choice.ts`. Generic `value` props are `NoInfer`, so `V` comes from `choices`.
- `Segments` always has a value (`V`); single `ChipSet` and `TileSet` take `V | null`. `Segments` and `Dropdown` take `size`: regular or compact (filter-pill height).
- `TileSet` has a visible label and `error`, and with `name` submits its value through a hidden input.
- `FacetChoice` stays controlled, since every facet is URL state. Photos are image URLs resolved by the caller, so the composition knows no domain types. The pill text comes from `summarize`, else the picked labels; custom content passes `summary` and `onClear`. Clear shows only while set and closes the burst.
- `useBurst` owns the halo and `BurstLayer` renders it; the stand-in and panel stack above it by paint order in the top layer, so the burst needs no z-index.
- `CriteriaSentence` (domain words for the home sentence) lives in `features/discover` until step 7 moves it to `ui/pets`.

**Derived behaviour** (computed from props, never configured):
- Single choice closes after commit. `multiple` stays open.
- Clear appears only when there is a value.
- The trigger summary comes from the selected labels, with `summarize` as an optional override.
- Counts render when present.

### 6.5 Overlays: shared mechanics, separate policies
**Mechanics** (foundations, headless):

| Hook | Responsibility |
|---|---|
| `usePresence(open, leave)` | Returns `{ mounted, leaving }`. State flips at once; `leave` runs while the node stays mounted, which unmounts when it settles. Reopening mid-exit keeps the node, and the enter motion retargets. `Presence` is built on it. |
| `useTopLayer(open)` | Returns props for the overlay's layer (rendered through a portal). Shown as a manual popover in the top layer where supported, otherwise a fixed layer at `depth-overlay` (§8). Modal `showModal()` stays with `Dialog` (step 5). |
| `useDismiss(active, { on, inside, onDismiss })` | Escape, Tab, outside (a press or focus arriving outside the `inside` elements), page scroll, resize. Each is opt-in. The handler gets the reason and event, so a caller can steer focus. It always runs, so dismissal does not depend on native light dismiss. |
| `useFocusScope(container, active, { initial, restore })` | Initial focus (first tabbable by default, after roving tabindex has picked its entry), restore on close only when focus was inside or lost. The modal trap lands with `Dialog` in step 5. |
| `useRovingFocus(group, active)` | The §9 roving tabindex contract over the group's element children. |
| `useScrollLock(active)` | Counted lock: `data-scroll-locked` on `html`, styled `overflow: hidden` in globals (the iOS-safe target); the layer sets `overscroll-behavior: contain`. Scrollbars are hidden app-wide, so no gutter is needed against layout shift. |
| `tabbables(root)`, `tabbableAfter(el)` | Tab order queries, for focus restore that moves on (Tab out of a burst). |
| `useAnchor(trigger, floating, placement, active)` | Keeps a floating element attached to its trigger: `over` (a stand-in laid on the trigger) or `below` (start or centre, flips above, kept inside the viewport edge). Measured (§8). |

**Policies** (compositions):

| Overlay | Modal | Dismiss | Focus | Extra |
|---|---|---|---|---|
| `Dialog` | yes | Escape; outside off for `role="alertdialog"` | trap, restore | `Dialog.Title` required (labelled-by) |
| `Sheet` | yes | Escape, outside, drag down | trap, restore | edge-anchored, momentum dismiss |
| `Popover` | no | Escape, outside | first focusable, restore | anchored, scales from trigger |
| `Lightbox` | yes | Escape, outside | trap, restore | arrow keys and swipe between photos |
| `BurstLayer` | no, but visually focused (halo) | Escape, outside, Tab, scroll | moves to first bubble, restore | halo blur |
| `Toaster` | no top layer | timed, swipe | never steals focus | polite live region |

### 6.6 Domain components (`ui/pets`)
```tsx
<PetPrint pet={summary} size="regular" />        // was PetTile
<MatchDeck pets={matches} onDecide={(id, verdict) => …} />
<CriteriaSentence value={criteria} onValueChange={patch} />   // composes SentenceChoice
<DistanceDial value={km} onValueChange={…} onValueCommit={…} /> // composes Range
```
These own pet copy, pet types and pet-specific tokens (`--deck-pass-hover`). The system never sees them.

---

## 7. Motion system

Motion sits in foundations and is independent of component styling. Any layer may use it. Its craft rules come from `review-animations` STANDARDS and `emil-design-eng`, applied as defaults, not absolutes.

### 7.1 Principles
1. **Justify it.** Every animation serves spatial continuity, state change, feedback or explanation.
2. **Fluid and elastic everywhere.** Every animation and transition is a spring: it bounces, stretches and settles. That includes changes of size, shape and layout. What varies with frequency is which spring, not whether it bounces.
   - Hover, press, colour and keyboard-driven moves (roving focus, arrow-key selection): `snappy`. They never delay the response or move focus late.
   - Size, layout, position and entrances (pickers, filters, reflow): `liquid`.
   - Signature moments (bursts springing out, the deck, emphasis bumps): `elastic`.
   - Exits and large surfaces: `gentle`, the least bounce.
   - Keyboard interaction is not excluded from motion. The rule is that motion must never block or slow input. A keypress takes effect immediately, and any animation runs alongside it and stays interruptible.
3. **Prefer `transform` and `opacity`.** Only these two are reliably composited, off the main thread, in all engines.
   - Other properties are allowed when they are the right tool, at a known cost:
     - `clip-path`, `filter` (blur) and `background-color` repaint every frame on the main thread in most engines. Use them for short durations and small areas, never on long lists or large layers.
     - Layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`, `grid-template-rows`) re-run layout every frame. Use them only when the transform equivalent is wrong, for example text reflowing while a container resizes, and keep them short and isolated (`contain: layout`).
   - Size changes of inline content are real layout (`Morph`): the element springs to size and pushes its neighbours as it goes. Its content never wraps on the resizing axis (`nowrap` with clipping), so text does not reflow inside it.
   - Neighbours that jump (to another line, or back along one) glide there with `Flow` instead of teleporting.
4. **Spring fits direction and intent.** Entrances and moves use the bouncier springs; an element that leaves for good (the burst gather, a fade out) uses `gentle`, so it settles without a wobble.
5. **Interruptible.** Anything a user can re-trigger retargets from its current state instead of restarting.
   - **State never waits on motion.** A pick, close or dismiss changes state at once (value, trigger, focus, ARIA). Exit motion plays alongside through `usePresence`, which keeps the leaving node mounted (and `inert`) until it settles. No `await animation → setState` chains and no timed pauses before a close; motions that belong together run concurrently and overlap.
6. **Calm mode** is a variant of every preset, not an off switch. Reduced motion keeps opacity and colour and drops travel and scale.

### 7.2 Tokens
| Group | Tokens |
|---|---|
| Duration | `instant` 0, `tap` 120ms, `quick` 180ms, `settle` 240ms, `overlay` 320ms, `signature` 480ms |
| Spring | `snappy` {duration .28, bounce .3}, `liquid` {duration .42, bounce .38}, `elastic` {duration .5, bounce .5}, `gentle` {duration .45, bounce .2}. Compiled at build time to `linear()` strings with a settle duration, plus a cubic-bezier fallback for engines without `linear()` (§8). CSS uses `var(--motion-spring-NAME-duration) var(--motion-spring-NAME)`. There are no cubic easing tokens; the legacy `--ease-*` and `--motion-fast/base/slow` aliases point at springs until step 8 removes them. |
| Distance | `nudge` 0.25rem, `shift` 0.5rem, `travel` 1.5rem, plus element-relative percentages |
| Scale | `press` .97, `enter` .96, `emphasis` 1.04, `bump` 1.18, `pop` .6, `seed` .3, `settle` .98 |
| Turn, blur | `turn-tilt` -3deg, `blur-soft` 4px |
| Stagger | `tight` 30ms, `loose` 60ms, `cap` 240ms total; the cap stops long lists from dragging |
| Loop | `loop-spin` 700ms, `loop-shimmer` 1400ms. Indeterminate indicators (`Spinner`, `Placeholder`) run at a constant rate, so they are linear loops, not springs. Calm mode: the spinner breathes (opacity) instead of turning, the placeholder holds still. |

- Durations time delays and sequencing only; motion takes its length from its spring.
- `elastic` is the boldest spring, kept for the halo bursts, the deck and emphasis.

### 7.3 Public API: declarative
Components and features **describe** motion. They never call the engine.

```tsx
// 1. State-driven: the component sets data attributes, and its CSS module transitions them.
<Action emphasis="primary">Save</Action>                // press feedback is built in

// 2. Presence: enter and exit named by preset, unmount waits for the exit.
<Presence show={open} enter="rise" exit="sink">
  <Toast … />
</Presence>

// 3. Groups: one entrance per container, staggered.
<Stagger preset="rise" step="tight">
  {pets.map((p) => <PetPrint key={p.id} pet={p} />)}
</Stagger>

// 4. Size morph: the child springs from its previous size when `on` changes, pushing its neighbours.
<Morph on={shown}>…</Morph>

// 5. Fluid reflow: items of the child that jump when layout changes glide to their new place.
<Flow><p>{words}{choices}</p></Flow>

// 6. Scroll reveal: progressive enhancement only.
<Reveal preset="rise">…</Reveal>
```

- Compositions own their signature motion internally. `FacetChoice` and `SentenceChoice` scatter and gather; `Sheet` and `MatchDeck` handle drag and release. Consumers get it by using the component, with no motion props.
- Calm mode, cancellation on unmount and interruption are built into these primitives. A consumer cannot forget them.
- Motion primitives add no DOM. Each takes exactly one child element and attaches to it (`useSlot` merges refs; `Reveal` merges its class), so they are valid in any content model, including inside `<p>`, and never break layout or child selectors. `Stagger` wraps the container whose items it animates.

### 7.4 Choosing a technique (internal)
| Need | Technique | Why |
|---|---|---|
| State change on a mounted element (hover, press, selected, open) | CSS transition on data-attribute change | Interruptible, declarative, no JS |
| Enter or exit of top-layer UI | CSS `@starting-style` + `transition-behavior: allow-discrete` on `display`/`overlay`; WAAPI fallback (§8) | Native, no mount bookkeeping where supported |
| Measured or origin-based motion (burst from trigger, FLIP morph, stagger from a point) | Web Animations API inside the engine | JS control, `.finished` promises, `cancel()`, composited for transform and opacity |
| Gesture following (deck drag, sheet drag) | Pointer events writing `transform` directly on the element, then a WAAPI spring from the release velocity | 1:1 tracking, no CSS-variable recalculation storms |
| Scroll-linked reveal | CSS `animation-timeline: view()` behind `@supports`; static content otherwise | Off main thread, no listeners |
| Route transitions | **Deferred.** | Revisit when React ships `<ViewTransition>` as stable. |
| JS motion library (`motion`) | **Not adopted.** | WAAPI and CSS cover every current need. |

When to revisit a JS motion library: only if a case needs velocity-preserving spring retargeting mid-flight across many elements, which the engine can't do within budget. Add it then with a bundle-size comparison and route-level code-splitting.

### 7.5 Engine (internal) and presets
The engine is an implementation detail of `foundations/motion`. It is imported only by the declarative primitives above, by compositions with gestures or FLIP, and by `ui/pets` components with gestures (`MatchDeck`).

```ts
// internal
const motion = useMotionScope();          // cancels everything it started on unmount
motion.play(el, preset, { channel: "transform", signal });
await motion.sequence([…steps]);
motion.stagger(els, preset, { from: originRect, step: "tight" });
```

Presets are plain data: a function of the element and calm mode that returns keyframes, a spring token and the channels it takes. Origin-aware presets are factories (`scatter(rect)`).

| Family | Built (step 2) | Added with their first consumer |
|---|---|---|
| Enter / exit | `fadeIn`, `fadeOut`, `rise`, `descend`, `sink`, `pop` | `fadeScale` (overlays, step 5), `slideFromEdge` (Sheet, step 5) |
| Origin and reveal | `scatter(rect)`, `gather(rect)`, `growFrom(rect)`, `shrinkInto(rect)` | `expand` (step 5) |
| Size and position | `resize(fromSize)`, used by `Morph`; `glide(offset)`, used by `Flow` | |
| Emphasis | `bump` | `pulse`, `shake` with colour-flash calm variant (inputs, step 4) |
| Gesture feedback | none yet | `press`, `follow`, `release(velocity)`, `rubberBand` (MatchDeck, step 6) |

### 7.6 Ownership, interruption, cancellation
- **One owner per element per channel.** The engine keeps a `WeakMap<Element, Map<Channel, Animation>>`. Channels are `transform`, `place` (the `translate` property, so a glide never fights an entrance or a bump), `opacity`, `clip`, `filter` and `layout`. Starting a new animation on a busy channel calls `commitStyles()` and then `cancel()` on the old one, so the new animation starts from where the element visually is. Two animations never fight over one property.
- **Scope:** `useMotionScope` collects every handle it creates and cancels them on unmount, or when a passed `AbortSignal` fires. No stale animation resolves after unmount.
- **State lives in React, motion follows it.** Components change state (`open`, `selected`), and motion reacts. React never waits on an animation to be correct. Only `Presence` delays unmount, for the exit.
- **Orchestration:** `sequence` and `stagger` return a single cancellable handle. Reopening a burst mid-gather cancels the gather and scatters from the current positions.
- **Calm mode:** read once through `useSyncExternalStore` on `matchMedia('(prefers-reduced-motion: reduce)')`. Every primitive picks the calm variant automatically, and CSS modules use the same media query.

### 7.7 Documentation
The gallery's motion page has, for each preset and declarative primitive:
- a live example with replay
- 0.2× slow-motion
- a calm-mode toggle (forced through `data-calm` on the showcase root)
- the token values used
- the rationale, the property cost and the fallback

---

## 8. Platform support: feature detection and fallbacks

Targets are current evergreen Chrome, Safari and Firefox, plus iOS Safari 17+. Features are always detected, never inferred from the user agent. Detection runs once, in `foundations/platform.ts` for JS and with `@supports` in CSS.

| Feature | Detection | Fallback |
|---|---|---|
| Popover API (`popover`, `showPopover`, `:popover-open`) | `"showPopover" in HTMLElement.prototype` | `useTopLayer` keeps the same portal layer, fixed at `depth-overlay`. `useDismiss` provides dismissal and `useFocusScope` the focus handling on both paths. |
| `<dialog>` + `showModal()` | `"showModal" in HTMLDialogElement.prototype` | Supported in all targets; same portal path as above if absent. |
| Anchor positioning (`anchor-name`, `position-anchor`, `position-try`) | `CSS.supports("anchor-name: --a")`, `@supports (anchor-name: --a)` in CSS | Not used yet. `useAnchor` measures the trigger (`getBoundingClientRect`) every animation frame while active and places with `translate`, so it never collides with motion on `transform`. Scroll and resize events are not enough: reflow (a word changing, a line wrapping, a `Morph`) moves the trigger without any event. Native anchor positioning is revisited with the top-layer burst in step 5, where it must also match the viewport-edge clamp and keep anchors that are `visibility: hidden`. |
| `@starting-style` | No direct `@supports` test exists. Gate on `transition-behavior: allow-discrete`, which shipped alongside it: `supports("entryTransitions")` in JS, `@supports (transition-behavior: allow-discrete)` in CSS modules. | Without it, `Presence` plays the enter preset through WAAPI after mount. The end state is identical, and content is never hidden waiting for an animation. |
| Discrete transitions (`transition-behavior: allow-discrete` on `display`, `overlay`) | `CSS.supports("transition-behavior: allow-discrete")` | `Presence` keeps the element mounted and plays the exit preset through WAAPI, then unmounts or hides it. |
| `linear()` easing (spring tokens) | `@supports (transition-timing-function: linear(0, 1))` | Each spring token ships an overshooting cubic-bezier fallback (`snappy` `cubic-bezier(.3,1.35,.5,1)`, `liquid` `(.34,1.56,.5,1)`, `elastic` `(.3,1.8,.45,1)`, `gentle` `(.3,1.2,.5,1)`): one overshoot instead of a settle, still elastic. |
| Scroll-driven animations (`animation-timeline`) | `@supports (animation-timeline: view())` | Content renders in its final state. No reveal, and no JS scroll listener. |
| `backdrop-filter` (halo, glass) | `@supports (backdrop-filter: blur(1px))` or `-webkit-` | Opaque `color-veil` scrim. |

iOS-specific rules:
- Use `dvh` and `svh` units, never `vh`, for full-height sheets and the deck.
- Scroll lock uses `overflow: hidden` on `html` and `overscroll-behavior: contain` on the overlay. `body` overflow alone doesn't stop iOS scrolling.
- Gesture surfaces set `touch-action` explicitly (`pan-y` on the deck) so native scrolling and custom drags don't conflict.
- `:hover` styles are gated by `@media (hover: hover) and (pointer: fine)`, so taps don't leave sticky hover states.

---

## 9. Accessibility contracts

Target: **WCAG 2.2 AA**. Every composition's showcase entry lists its contract.

| Area | Contract |
|---|---|
| Semantics | Native element first: `<button>`, `<a>`, `<input type=range>`, `<select>`, `<dialog>`. ARIA only where no native element exists (listbox bubbles, radiogroup segments). |
| Keyboard: simple controls | Each button, link and input is one Tab stop. Enter and Space activate buttons. |
| Keyboard: composite widgets (roving tabindex) | `Segments`, `ChipSet`, `TileSet`, the bubble listbox in `SentenceChoice` and `FacetChoice`, and the `PrintStack` thumbnails are each **one Tab stop**. Tab enters on the selected item, or the first enabled item if none is selected; disabled items are skipped. Only that item has `tabindex="0"`, the rest `-1`. Arrow keys move focus within the widget, wrapping at the ends; Home and End jump to the first and last. Tab and Shift+Tab leave the widget, and focus returns to the last focused item on re-entry. |
| Keyboard: selection | Radiogroups (`Segments`, single `ChipSet`, `TileSet`): arrows move focus **and** select (WAI-ARIA radio pattern); `useRovingFocus` does this for any `role="radiogroup"` by clicking the item it lands on, and Tab enters on the checked item. Tab into a group with nothing checked focuses the first item without choosing it. Single-select listbox: arrows move focus, Enter or Space selects and closes. Multi-select (`multiple`): arrows move focus, Space toggles, and the panel stays open. |
| Keyboard: overlays | Escape closes and returns focus to the trigger. Modal overlays trap Tab. In the burst, Tab closes and moves focus to the next control after the trigger. |
| Keyboard: gestures | Every drag has a non-drag equivalent (2.5.7): deck pass and like buttons, `Range` arrow keys, Sheet close button. |
| Focus | One visible ring (`color-focus`, `border-ring`, offset). Focus is never hidden under sticky chrome (2.4.11, via `scroll-padding`). |
| Names | Every control has an accessible name. `IconAction` requires `label` at the type level. |
| State | `aria-checked`, `aria-selected`, `aria-pressed`, `aria-expanded`, `aria-busy` and `aria-invalid` mirror state. Errors are tied to inputs with `aria-describedby`. |
| Live updates | "Showing N pets" and toasts use a polite live region. Errors use assertive only on submit. |
| Contrast | Text 4.5:1; large text and UI parts 3:1. Pairs are documented in the colour section of the gallery. |
| Targets | At least `size-target-min` (44px) hit area on touch, even when the visual is smaller. |
| Motion | Every preset has a calm variant. No auto-playing motion over 5s. |
| Zoom/reflow | Usable at 320 CSS px wide and 200% text zoom. |

---

## 10. Responsive behaviour and performance

### 10.1 Responsive
- Mobile first.
- Reference viewports the design targets: 360×740, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080, plus 320px at 200% zoom.
- Container queries for components; viewport queries for page templates only.

### 10.2 React performance practices
- Server Components by default. There are 40 `"use client"` files in `ui/` today; the target is interactive leaves only.
- No effects for derived state. Use functional `setState`, and subscribe to derived booleans (Vercel `rerender-*`).
- Filters stay in the URL. Non-urgent URL updates go through `startTransition`.
- No barrel imports. Heavy, rarely opened UI (Lightbox, LocationPicker map) uses `next/dynamic`.
- Global listeners (scroll, resize, reduced-motion) are shared through one subscription each, not set up per component.

### 10.3 Performance budgets: lab and field are separate
These budgets are targets for the design. Measuring them is not part of this migration.

**Lab** (synthetic, reproducible; useful for comparing builds and catching regressions):
| Metric | Budget | Where |
|---|---|---|
| First Load JS per route | No growth over today's build output; any step that adds more than 2 kB gz needs a stated reason | `next build` route table |
| LCP (lab) | ≤ 2.5s | DevTools or Lighthouse, mobile emulation, 4× CPU throttle |
| TBT (lab proxy for responsiveness) | ≤ 200ms | Lighthouse |
| CLS (lab) | ≤ 0.1 | Lighthouse |
| Animation frames | No long task over 50ms; no layout during burst open, close or deck swipe | DevTools Performance panel, 4× throttle |

INP cannot be measured in the lab. Lab numbers only show what is likely, not what users actually get.

**Field** (real users; the only source of truth for Core Web Vitals):
| Metric | Budget, at the 75th percentile |
|---|---|
| LCP | ≤ 2.5s |
| INP | ≤ 200ms |
| CLS | ≤ 0.1 |

Field data needs collection: Next's `useReportWebVitals` sending to an endpoint, or CrUX once traffic is enough. **Deferred**, because this migration adds no new tooling. Until then, field budgets are design intent only.

### 10.4 Gallery as living specification
- `/dev/design-system` (dev-only, already 404s in production) is built from colocated `*.showcase.tsx` files.
- Each showcase renders `system/showcase/Showcase` (purpose, examples through `Showcase.Example`, keyboard, ARIA, tokens). `PrimitiveShowcases` and `CompositionShowcases` list them by job through `ShowcaseGroups`. Examples use uncontrolled props (`defaultValue`, `defaultChecked`) so the gallery needs no state of its own; `FacetChoice` is controlled, so its showcase holds state.
- Each component entry shows: purpose, variants, states, composition examples, keyboard map, ARIA notes and tokens used.
- Motion entries follow §7.7.
- The gallery is documentation, built as part of each step. It is not a verification step.

---

## 11. Migration sequence

Steps 1 to 3 laid foundations; step 4 began the replacement. From step 4 on, **each step replaces one area end to end in one commit**: build the new parts, port every consumer, delete the old files and their gallery section. Nothing old is restyled, extended or kept as an alias in the meantime; an old component is either untouched or gone. The gallery shows only the new system plus, under "Not yet replaced", the old sections still waiting for their step.

**Scope rule for this migration:**
- No tests, lint, typecheck, screenshots or manual verification are run. No time is spent reading test output.
- No new verification tooling is added.
- Existing tests are not updated unless asked; tests that import removed modules are listed in the step's commit message for you to decide on.

**Rollback:** any step is reverted with a single commit revert. Because a step deletes only what it fully replaced, the tree works after every step.

| # | Step | Delivers |
|---|---|---|
| 1 | Tokens v2 | New `tokens.json` (primitive and semantic tiers, motion tokens), generated css and ts with literal unions, spring→`linear()` compile with fallbacks, old names kept as aliases |
| 2 | Platform and motion | `platform.ts` detection; motion engine, channels, presets with calm variants; `Presence`, `Stagger`, `Morph`, `Flow`, `Reveal`; every motion a spring; burst and location motion ported to it; `useAnchor` brought forward from step 3, since burst stand-ins must follow their reflowing trigger |
| 3 | Behaviours | `useRovingFocus`, `useDismiss`, `useFocusScope`, `useTopLayer` (with portal fallback), `useScrollLock`, tab order queries; bursts and the location picker ported onto them. `useControllable` moves to step 4 with the primitives that consume it; the modal trap to step 5 with `Dialog`. |
| 4 | Primitives | `useControllable`; Text, Stack, Row, Grid, Surface, Icon (moved from `design-system/icons`), Action, IconAction, TextInput, TextArea, Checkbox, Switch, Range, Avatar, Photo, Badge, Spinner, Placeholder, with showcase entries in the gallery. Button, IconButton, RoundAction, RadiusSlider, Skeleton, Spinner, Avatar, AvatarStack, Pill, Checkbox and Switch are replaced and deleted; their consumers are ported. `TextField` and `TextArea` (old) now render the new inputs inside the old `Field` until step 5. Tokens added: `color-ink-deep`, `motion-loop-*`. |
| 5 | Fields and choices | `Field` (label, hint or error) over TextInput, TextArea and `Dropdown` (native select); `Segments`, `ChipSet`, `TileSet`; the burst kit (`BurstLayer`, `useBurst`) with `SentenceChoice` and `FacetChoice`; `useRovingFocus` selects on arrow keys in radiogroups. Deleted Field, TextField, TextArea (old), Select, InlineSelect, Chips, Choice.module.css, SegmentedControl, RadioTiles, useRovingGroup, WordBurst, PhotoBurst, PopoverPill, `patterns/useBurst`, SortSelect and the gallery Forms section; SentenceFilter became `features/discover/CriteriaSentence`. Ported: sign-in and welcome forms, ConfirmDialog, FilterBar, FilterPanel (species as Segments, traits as a multiple ChipSet), the sort control, the home sentence. |
| 6 | Overlays and feedback | `Dialog` (modal `showModal`, focus trap), `ConfirmDialog`, `Sheet`, `Lightbox`, `Toaster`, `EmptyState`, `StatusPage`; z-index 190/200 removed. Deletes useModalDialog, Dialog.module.css, the old Sheet, Gallery/Lightbox, toast, EmptyState, StatusPage, and the gallery Feedback section. |
| 7 | Pets layer | `ui/pets`: `PetPrint` (PetTile), `PrintStack` (Gallery), `MatchDeck` with its card, actions and empty state, `MatchCount`, `CriteriaSentence`, `DistanceDial`, `FitMeter` (Meter); deck gestures through the motion engine. Deletes `patterns/MatchDeck`, PetTile, MatchCount, Meter. |
| 8 | Page chrome and features | `features/layout`: `AppShell`, `TopNav`, `TabBar`, `PageGrid`, `StickyPanel`, `MobileActionBar`, `Breadcrumbs`, `ScrollBar`; pages composed from Text, Stack, Row and Grid instead of `type-*` classes and ad-hoc margins; splash choreography on motion presets. Deletes `design-system/layout` and the gallery Layout section. |
| 9 | Contract | Delete what is left of `design-system/` (gallery moves to `system/showcase`), drop legacy token aliases and `type-*` classes, add layer READMEs, list the tests that import removed paths. |

---

## 12. Assumptions and decisions

### Assumptions
1. **Browser support:** current evergreen Chrome, Safari and Firefox, and iOS Safari 17+, with the fallbacks in §8.
2. **Light theme only.** The semantic tier keeps dark mode possible.
3. **Visual parity is the intent.** Primitive spacing steps are kept, so no values are snapped. You hand-test when you choose to.
4. **The halo burst and the deck are the signature moment.** Everything else stays restrained.

### Decided
- No tests, lint, typecheck, screenshots or manual verification during this migration (§11).
- Route transitions are deferred (§7.4).
- No axe-core and no new verification tooling. The ESLint boundary rule and field Web Vitals collection are listed as deferred follow-ups.
- Structural colours get expressive names, intents get conventional ones (§5.1). Spacing keeps both tiers (§5.3).

### Still open
None blocking. Revisit after migration: boundary lint rule, field Web Vitals collection, route transitions.

### Visual direction note (`frontend-design`)
The current palette is a warm cream canvas with an orange accent, and the skill lists exactly that pairing as a common sign of AI-generated design. The brand is established and you like it, so this spec keeps it. The distinctive identity comes from the photo prints, the halo bursts and the Fredoka and Instrument Serif voices. Revisiting the accent hue would be a separate design exploration with prototype options, not part of this refactor.
