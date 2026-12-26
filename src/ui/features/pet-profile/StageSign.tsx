import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./StageSign.module.css";

/**
 * The wooden signpost with the page's one main action. A sign that leads nowhere has its word burnt
 * into the wood instead of stuck on, so it does not look pressable.
 * @param href where it leads, or null
 */
export function StageSign({ href, children }: Readonly<{ href: string | null; children: ReactNode }>) {
  return (
    <div className={styles.post}>
      {href ? (
        <Link href={href} className={styles.sign}>
          <span className="cutout">{children}</span>
        </Link>
      ) : (
        <p className={styles.sign} data-closed>
          {children}
        </p>
      )}
    </div>
  );
}
