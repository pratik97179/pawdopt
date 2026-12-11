import type { ReactNode } from "react";
import styles from "./StickyPanel.module.css";

/** Raised panel that sticks under the nav from bp-medium and flows inline below. */
export function StickyPanel({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <aside className={styles.panel} aria-label={label}>
      {children}
    </aside>
  );
}
