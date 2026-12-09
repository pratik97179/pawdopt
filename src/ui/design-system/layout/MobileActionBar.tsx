import type { ReactNode } from "react";
import styles from "./MobileActionBar.module.css";

/** Bar fixed above the TabBar on compact screens, for the page's main action. */
export function MobileActionBar({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div role="region" aria-label={label} className={styles.bar}>
      {children}
    </div>
  );
}
