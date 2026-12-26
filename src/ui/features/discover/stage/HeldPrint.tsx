import type { ReactNode } from "react";
import styles from "./PetHolder.module.css";
import { units } from "./units";

export const PHOTO_HEIGHT = 320;
/** Room above the print for the head of the animal holding it. */
export const HEAD_ROOM = 94;

/** A hand-drawn rectangle. */
const outline = (w: number, h: number) =>
  `M10 3C${w * 0.3} -2 ${w * 0.7} 5 ${w - 9} 1C${w - 1} 1 ${w + 1} 5 ${w} 12C${w - 4} ${h * 0.35} ${w + 3} ${h * 0.7} ${w - 1} ${h - 10}C${w - 1} ${h - 2} ${w - 5} ${h} ${w - 12} ${h - 1}C${w * 0.7} ${h + 3} ${w * 0.3} ${h - 3} 10 ${h}C2 ${h} -1 ${h - 4} 1 ${h - 12}C4 ${h * 0.7} -3 ${h * 0.3} 1 11C1 5 4 3 10 3Z`;

/**
 * The white paper a pet's photo is printed on, with its hand-drawn edge.
 * @param width how wide it is, in units
 * @param clip id for the shape of its edge, which the photo is cut to
 * @param children what is printed on it
 */
export function HeldPrint({
  width,
  clip,
  children,
}: Readonly<{ width: number; clip: string; children: ReactNode }>) {
  const shape = outline(width, PHOTO_HEIGHT);
  const box = `0 0 ${width} ${PHOTO_HEIGHT}`;
  return (
    <div className={styles.print} style={{ top: units(HEAD_ROOM), height: units(PHOTO_HEIGHT) }}>
      <svg className={styles.sheet} viewBox={box} aria-hidden="true">
        <clipPath id={clip} clipPathUnits="objectBoundingBox">
          <path d={shape} transform={`scale(${1 / width} ${1 / PHOTO_HEIGHT})`} />
        </clipPath>
        <path className={styles.edge} d={shape} />
      </svg>
      {children}
      <svg className={styles.sheet} viewBox={box} aria-hidden="true">
        <path className={styles.frame} d={shape} />
      </svg>
    </div>
  );
}
