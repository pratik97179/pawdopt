import type { CSSProperties, ReactNode } from "react";
import styles from "./Doodle.module.css";
import { units } from "./units";

/** Room around a drawing for its paper edge, in units. */
const EDGE = 14;

/** The ink wobble and the cut paper edge every `Doodle` is drawn with. Mount once on the page. */
export function DoodleInk() {
  return (
    <svg className={styles.ink} aria-hidden="true">
      <filter id="doodle-ink" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="1" seed="4" result="wave" />
        <feDisplacementMap in="SourceGraphic" in2="wave" scale="5" xChannelSelector="R" yChannelSelector="G" result="drawn" />
        <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="8" />
        <feColorMatrix values="0 0 0 0 .17 0 0 0 0 .13 0 0 0 0 .1 0 0 0 .55 -.2" result="grain" />
        <feComposite in="grain" in2="drawn" operator="in" result="speckle" />
        <feMerge>
          <feMergeNode in="drawn" />
          <feMergeNode in="speckle" />
        </feMerge>
      </filter>
      <filter id="doodle-cut" x="-15%" y="-15%" width="130%" height="130%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="5" />
        <feGaussianBlur stdDeviation="1.6" />
        <feComponentTransfer result="edge">
          <feFuncA type="linear" slope="9" intercept="-3" />
        </feComponentTransfer>
        <feFlood className={styles.paper} />
        <feComposite in2="edge" operator="in" result="paper" />
        <feMerge>
          <feMergeNode in="paper" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </svg>
  );
}

/**
 * A drawing in ink with a cut paper edge, for one whose colour or length is not known ahead.
 * @param width width of the drawing in units
 * @param height height of the drawing in units
 * @param x distance from the left of what it stands in, in units
 * @param y distance from the top of what it stands in, in units
 * @param children shapes; those without a fill are lines
 */
export function Doodle({
  width,
  height,
  x = 0,
  y = 0,
  children,
}: Readonly<{ width: number; height: number; x?: number; y?: number; children: ReactNode }>) {
  const place: CSSProperties = {
    left: units(x - EDGE),
    top: units(y - EDGE),
    width: units(width + 2 * EDGE),
    height: units(height + 2 * EDGE),
  };
  return (
    <svg
      className={styles.doodle}
      style={place}
      viewBox={`${-EDGE} ${-EDGE} ${width + 2 * EDGE} ${height + 2 * EDGE}`}
      aria-hidden="true"
    >
      <g filter="url(#doodle-cut)">
        <g className={styles.lines} filter="url(#doodle-ink)">
          {children}
        </g>
      </g>
    </svg>
  );
}
