import styles from "./AccountMenu.module.css";

const LOOP = "M138 -160C112 -40 128 40 146 74M206 -160C196 -30 170 44 150 74";

/** The cord a name badge hangs from, with the clip at its end. It runs on above the screen. */
export function Cord() {
  return (
    <svg className={styles.cord} viewBox="0 0 296 90" fill="none" strokeLinecap="round" aria-hidden="true">
      <path d={LOOP} stroke="var(--color-ink)" strokeWidth="9" />
      <path d={LOOP} stroke="var(--color-accent)" strokeWidth="5.5" />
      <path d={LOOP} stroke="var(--mat-peach)" strokeWidth="1.4" strokeDasharray="3 5" />
      <rect
        x="139"
        y="66"
        width="18"
        height="15"
        rx="4"
        fill="var(--ref-color-steel-400)"
        stroke="var(--color-ink)"
        strokeWidth="3"
      />
    </svg>
  );
}
