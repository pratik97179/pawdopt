import Link from "next/link";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import styles from "./Breadcrumbs.module.css";

export type Crumb = Readonly<{ label: string; href?: string }>;

/**
 * Trail of parent pages ending in the current one.
 * @param items Crumbs in order; the last is the current page and is not a link.
 */
export function Breadcrumbs({ items }: Readonly<{ items: readonly Crumb[] }>) {
  return (
    <nav aria-label="Breadcrumb" className={styles.crumbs}>
      <ol>
        {items.map(({ label, href }, index) => {
          const last = index === items.length - 1;
          return (
            <li key={label}>
              {last || !href ? (
                <span aria-current={last ? "page" : undefined}>{label}</span>
              ) : (
                <Link href={href}>{label}</Link>
              )}
              {!last && <Icon name="chevron-right" size={16} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
