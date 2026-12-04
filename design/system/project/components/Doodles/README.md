# Doodles

Doodles are the hand-drawn layer behind sections: thin squiggles, stars, circles and arcs.

- 2px round-cap strokes in `text-primary` at `opacity-doodle`, no fill.
- 3–7 shapes per large section, in corners and empty space. Never behind body text.
- Shapes: dashed wave (`stroke-dasharray` 2 8), five-point star, small circle, short arcs.
- Absolutely positioned, `pointer-events:none`, scaled to the section with `preserveAspectRatio="xMidYMid slice"`.
