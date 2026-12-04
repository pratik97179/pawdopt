# PetCard

The pet card: one adoptable pet, the pet is the hero.

- `background-card`, `radius-card`, padding `space-card-inset`, `shadow-card`.
- Portrait: 10.625rem tall, `radius-portrait`, a `tint-*` background; the illustration stands on a floor ellipse at `opacity-floor`.
- Badge top-left (`label-tag`), save heart top-right (round icon button, filled `accent-bean` when saved, `aria-pressed`).
- Name `heading-card`, distance `label-badge` muted, breed · age `body-small` muted, shelter `label-badge` in `text-on-sage`.
- Hover: 3D tilt `perspective(50rem) rotateX(5deg) translateY(-0.5rem)` + `shadow-card-hover`.
- Grid: `repeat(auto-fill, minmax(fluid-card-min, 1fr))`, gap `space-grid-gap`.
