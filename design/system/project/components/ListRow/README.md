# ListRow

List rows: notifications, search results, event rows and map places share one shape.

- `background-card`, `radius-list-card`, padding `space-4`, `shadow-card`; read notifications sit on `background-read`.
- Leading icon tile `size-touch`+ square, `radius-input`, a `tint-*` per type; or a date tile (`radius-cta`) with `caption-eyebrow` month over a `heading-title` day.
- Title `label` (800), meta `body-small` `text-muted`, trailing time / action / unread dot (`status-unread`).
- Rows stack with `space-2_5`. Hover nudges 0.25rem right.
