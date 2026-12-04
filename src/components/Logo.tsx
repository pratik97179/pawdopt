import styles from './Logo.module.css';

type Props = {
  /** CSS length; defaults to size-logo-auth. */
  size?: string;
  className?: string;
};

/** The Pawdopt mark: off-white tile, charcoal paw, pink toe beans. Decorative; label the link around it. */
export function Logo({ size = 'var(--size-logo-auth)', className }: Props) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`${styles.logo} ${className ?? ''}`}
      style={{ width: size, height: size }}
    >
      <rect x="2" y="2" width="96" height="96" rx="28" className={styles.tile} />
      <ellipse cx="29" cy="44" rx="8" ry="10.5" transform="rotate(-22 29 44)" className={styles.paw} />
      <ellipse cx="42.5" cy="31" rx="8" ry="10.5" transform="rotate(-6 42.5 31)" className={styles.paw} />
      <ellipse cx="57.5" cy="31" rx="8" ry="10.5" transform="rotate(6 57.5 31)" className={styles.paw} />
      <ellipse cx="71" cy="44" rx="8" ry="10.5" transform="rotate(22 71 44)" className={styles.paw} />
      <path
        d="M50 49c12 0 24 12 24 22c0 8-8 12-16 10c-4-1-6-2-8-2s-4 1-8 2c-8 2-16-2-16-10c0-10 12-22 24-22z"
        className={styles.paw}
      />
      <ellipse cx="29.6" cy="46" rx="3.6" ry="4.6" transform="rotate(-22 29.6 46)" className={styles.bean} />
      <ellipse cx="42.8" cy="33" rx="3.6" ry="4.6" transform="rotate(-6 42.8 33)" className={styles.bean} />
      <ellipse cx="57.2" cy="33" rx="3.6" ry="4.6" transform="rotate(6 57.2 33)" className={styles.bean} />
      <ellipse cx="70.4" cy="46" rx="3.6" ry="4.6" transform="rotate(22 70.4 46)" className={styles.bean} />
      <path
        d="M50 58c7 0 13 6 13 11c0 4-4 6-8 5c-2-.5-3.5-1-5-1s-3 .5-5 1c-4 1-8-1-8-5c0-5 6-11 13-11z"
        className={styles.bean}
      />
    </svg>
  );
}

/** Logo tile + lowercase wordmark. */
export function LogoLockup({ size }: { size?: string }) {
  return (
    <span className={styles.lockup}>
      <Logo size={size} className={styles.lifted} />
      <span className={styles.wordmark}>pawdopt</span>
    </span>
  );
}
