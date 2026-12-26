import type { ReactNode } from "react";
import { felt } from "./lettering";
import styles from "./PetScene.module.css";

/**
 * The board and felt hills a pet's page is set on, with the yarn that leads from it to a home.
 * Fills the page at every size, drawn in units of `--u` that follow the window.
 * @param sign the signpost beside the house, or under everything on phones
 * @param label read out while the page is still loading
 */
export function PetScene({
  sign,
  label,
  children,
}: Readonly<{ sign: ReactNode; label?: string; children: ReactNode }>) {
  return (
    <div
      className={`${styles.stage} ${felt.variable}`}
      data-stage="full"
      role={label ? "status" : undefined}
      aria-label={label}
    >
      <div className={styles.scene}>
        <span className={styles.ground} aria-hidden="true" />
        <span className={styles.trail} aria-hidden="true" />
        <span className={styles.house} aria-hidden="true" />
        {children}
        {sign}
      </div>
    </div>
  );
}

/** Where the way back and sharing stand, at the top left, or at both ends on phones. */
export function SceneTop({ children }: Readonly<{ children: ReactNode }>) {
  return <div className={styles.top}>{children}</div>;
}

/** The name and the line under it. */
export function SceneWords({ children }: Readonly<{ children: ReactNode }>) {
  return <header className={styles.words}>{children}</header>;
}
