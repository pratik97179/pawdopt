import styles from "./AccountMenu.module.css";

const STRAP = "M7 -120C6 -60 7 20 12 37M23 -120C23 -60 21 20 16 37";

/** The strap the name tag hangs from, the same one its badge comes down on. It runs on above the screen. */
export function Strap() {
  return (
    <svg className={styles.strap} viewBox="0 0 28 40" fill="none" strokeLinecap="round" aria-hidden="true">
      <path d={STRAP} stroke="var(--color-ink)" strokeWidth="7" />
      <path d={STRAP} stroke="var(--color-accent)" strokeWidth="3.8" />
      <path d={STRAP} stroke="var(--mat-peach)" strokeWidth="1.1" strokeDasharray="2.5 4" />
    </svg>
  );
}
