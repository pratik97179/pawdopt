# MapPin

Map pins and the map plane.

- Teardrop 3.375rem: corners `radius-round` except the tip, rotated -45°, `border-width-heavy` `border-strong`, fill `pin-shelter` / `pin-vet` / `pin-park` / `pin-store`; line icon upright; ledge shadow under.
- The map is a plane tilted `rotateX(46deg) rotateZ(-8deg)` inside `map-frame`; pins counter-rotate so they stand up. Selected pin scales 1.25.
- "You are here": `map-you` dot, `background-card` ring, pulsing `map-you-pulse`.
- Production map: Mapbox GL with a custom style from the `map-*` tokens.
