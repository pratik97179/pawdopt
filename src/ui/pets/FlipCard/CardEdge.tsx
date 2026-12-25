import styles from "./FlipCard.module.css";

const FACETS = 5;
const QUARTER = Math.PI / 2;

/** Each corner's middle in corner radii from the card's own corner, and where its quarter circle starts. */
const CORNERS = [
  { right: 0, low: 0, cx: 1, cy: 1, start: 2 * QUARTER },
  { right: 1, low: 0, cx: -1, cy: 1, start: 3 * QUARTER },
  { right: 1, low: 1, cx: -1, cy: -1, start: 0 },
  { right: 0, low: 1, cx: 1, cy: -1, start: QUARTER },
] as const;

const fixed = (n: number) => n.toFixed(4);

/** Short strips that follow a corner's curve, sized in corner radii. */
const STRIPS = CORNERS.flatMap(({ right, low, cx, cy, start }) =>
  Array.from({ length: FACETS }, (_, i) => {
    const point = (step: number) => {
      const a = start + (step / FACETS) * QUARTER;
      return [cx + Math.cos(a), cy + Math.sin(a)] as const;
    };
    const [ax, ay] = point(i);
    const [bx, by] = point(i + 1);
    return {
      left: `calc(${right * 100}% + var(--round-paper) * ${fixed(ax)})`,
      top: `calc(${low * 100}% + var(--round-paper) * ${fixed(ay)})`,
      height: `calc(var(--round-paper) * ${fixed(Math.hypot(bx - ax, by - ay))} + 0.7px)`,
      transform: `rotateZ(${fixed(Math.atan2(ax - bx, by - ay))}rad) rotateY(90deg)`,
    };
  }),
);

/** The card's cut edge, laid along both sides and round the corners, so it is thick when seen side-on. */
export function CardEdge() {
  return (
    <>
      <i className={styles.edge} data-side="left" />
      <i className={styles.edge} data-side="right" />
      {STRIPS.map((style, i) => (
        <i key={i} className={styles.edge} style={style} />
      ))}
    </>
  );
}
