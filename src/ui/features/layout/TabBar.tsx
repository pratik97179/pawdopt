"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { LinkPending } from "./LinkPending";
import { isActivePath, tabBarItems } from "./navItems";
import styles from "./TabBar.module.css";

/** Bottom navigation with five destinations, shown only below bp-compact. */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className={styles.bar}>
      {tabBarItems.map(({ label, href, icon }) => {
        const active = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className={styles.tab}
            aria-current={active ? "page" : undefined}
          >
            <Icon name={icon} size={24} />
            {label}
            <LinkPending />
          </Link>
        );
      })}
    </nav>
  );
}
