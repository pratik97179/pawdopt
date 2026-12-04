# Button

Buttons start actions; primary buttons stand on a hard ledge like a toy block.

- **Primary**: `action-primary` fill, `text-inverse`, `label-button`, `radius-input`, padding `space-3_5` × `space-6`, `shadow-button-ledge`. Pressed: translateY(3px), 1px ledge.
- **Primary full-width (auth)**: same with `radius-cta`, padding `space-4`, width 100%.
- **Outline**: transparent, `border-width-default` `border-strong`. Secondary actions (Cancel, Mark all as read).
- **Light-on-tint**: `background-card` fill with ledge, used on dark or saturated cards ("You're going").
- **Link**: underlined `label`, `text-muted` (Skip, Reset, Forgot password).
- Toggled states confirm in the label ("Going ✓") and set `aria-pressed`. One primary per area.
