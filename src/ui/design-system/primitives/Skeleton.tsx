import styles from "./Skeleton.module.css";

/**
 * Placeholder block shown while content loads.
 * @param width CSS width, defaults to full width.
 * @param height CSS height.
 * @param round Makes the block circular.
 */
export function Skeleton({
  width = "100%",
  height = "1rem",
  round = false,
}: Readonly<{ width?: string; height?: string; round?: boolean }>) {
  return (
    <span
      aria-hidden="true"
      className={styles.skeleton}
      data-round={round || undefined}
      style={{ width, height }}
    />
  );
}
