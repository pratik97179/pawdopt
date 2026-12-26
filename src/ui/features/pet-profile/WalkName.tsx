import type { CSSProperties } from "react";
import styles from "./WalkName.module.css";

/** Letters that fit across at full size; longer names are set smaller. */
const ROOM = 6.8;

/** The pet's name, as large as its length allows. */
export function WalkName({ name }: Readonly<{ name: string }>) {
  const fit = Math.min(1, ROOM / name.length);
  return (
    <h1 className={styles.name} style={{ "--fit": fit.toFixed(3) } as CSSProperties}>
      {name}
    </h1>
  );
}
