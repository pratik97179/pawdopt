import { Doodle } from "./Doodle";
import styles from "./MapLens.module.css";

/** The magnifying glass's wooden handle. */
export function LensHandle() {
  return (
    <span className={styles.handle}>
      <span className={styles.grip}>
        <Doodle width={56} height={26} y={-13}>
          <g strokeWidth="4">
            <path className={styles.neck} d="M-4 6L9 6L9 20L-4 20Z" />
            <path className={styles.wood} d="M9 3C24 1 40 1 48 4C57 7 57 19 48 22C40 25 24 25 9 23Z" />
            <path className={styles.gleam} strokeWidth="3.5" d="M17 8C25 7 32 7 38 8" />
          </g>
        </Doodle>
      </span>
    </span>
  );
}
