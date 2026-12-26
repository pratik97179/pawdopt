import styles from "./StageActions.module.css";

const ARROW = "M5 27L27 8 28 19C40 18 50 20 57 24L55 36C47 32 38 31 28 32L28 45Z";

/** An arrow back, cut out like the word beside it. */
export function BackArrow() {
  return (
    <svg className={styles.icon} viewBox="0 0 62 54" aria-hidden="true">
      <path className={styles.rim} d={ARROW} />
      <path fill="#c4492f" d={ARROW} />
    </svg>
  );
}

/** A folded paper plane. */
export function SharePlane() {
  return (
    <svg className={styles.icon} viewBox="0 0 62 54" aria-hidden="true">
      <path className={styles.rim} d="M4 27L58 4 43 50 28 38 20 50 18 32Z" />
      <path fill="#4f97a3" d="M4 27L58 4 18 32Z" />
      <path fill="#2f6b76" d="M58 4L18 32 20 50 28 38Z" />
      <path fill="#6fb3bd" d="M58 4L43 50 28 38Z" />
    </svg>
  );
}
