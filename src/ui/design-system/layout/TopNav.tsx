"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountMenu } from "@/ui/features/auth/AccountMenu";
import { Icon } from "../icons/Icon";
import { Button } from "../primitives/Button";
import type { NavAccount } from "./navAccount";
import { isActivePath, topNavItems } from "./navItems";
import styles from "./TopNav.module.css";

/**
 * Sticky frosted header: brand, section links and the sign-in action or account menu.
 * Links show text from bp-medium, icons only below; the TabBar takes over below bp-compact.
 */
export function TopNav({ account }: Readonly<{ account?: NavAccount }>) {
  const pathname = usePathname();
  return (
    <header className={styles.nav}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <Icon name="paw" size={26} />
          pawdopt
        </Link>
        <nav aria-label="Main" className={styles.links}>
          {topNavItems.map(({ label, href, icon }) => (
            <Link
              key={href}
              href={href}
              className={styles.link}
              aria-current={isActivePath(pathname, href) ? "page" : undefined}
            >
              <Icon name={icon} size={20} />
              <span className={styles.label}>{label}</span>
            </Link>
          ))}
        </nav>
        <div className={styles.end}>
          {account ? (
            <AccountMenu account={account} />
          ) : (
            <Button href="/sign-in">Sign in</Button>
          )}
        </div>
      </div>
    </header>
  );
}
