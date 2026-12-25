import type { CSSProperties, ReactNode } from "react";
import type { Mat } from "../../foundations/tokens/tokens";
import styles from "./Tape.module.css";

/**
 * A strip of paper tape stuck on the board with a few words on it, for a
 * count or the name of a section.
 * @param tint colour of the tape
 * @param turn tilt in degrees
 */
export function Tape({
  tint = "sage",
  turn = 0,
  children,
}: Readonly<{ tint?: Mat; turn?: number; children: ReactNode }>) {
  return (
    <span
      className={styles.tape}
      style={
        {
          "--tape-tint": `var(--mat-${tint})`,
          "--tape-turn": `${turn}deg`,
        } as CSSProperties
      }
    >
      {children}
    </span>
  );
}
