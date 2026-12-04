# Rail

The floating rail: main navigation on every screen after login.

- Vertical pill, width `size-rail`, `background-card`, `radius-rail`, `shadow-floating`, floats beside content (never fixed, never 100vh).
- Logo on top (`size-logo-rail`), then Home · Search · Map · News · Alerts · Buddy · Settings.
- Item: `size-rail-item` wide, `radius-portrait`, padding `space-2_5` 0, icon `size-icon-md` over `caption-nav`, `text-muted`. Hover `background-subtle`; current `action-primary` + `text-inverse`, `aria-current="page"`.
- Under `bp-compact`: becomes a full-width horizontal bar above content (`radius-dialog`); the logo hides, items share the width equally (min `size-touch`), labels become visually hidden (still announced).
