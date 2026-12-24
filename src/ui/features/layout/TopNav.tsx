"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountMenu } from "@/ui/features/auth/AccountMenu";
import { LinkPending } from "./LinkPending";
import type { NavAccount } from "./navAccount";
import { isActivePath, topNavItems } from "./navItems";
import styles from "./TopNav.module.css";

/**
 * Sticky frosted header: wordmark, centred section links and the sign-in link or account menu.
 * The TabBar takes over the section links below bp-compact.
 */
export function TopNav({ account }: Readonly<{ account?: NavAccount }>) {
  const pathname = usePathname();
  return (
    <header className={styles.nav}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} data-brand>
          pawdopt
          <span className={styles.dot} aria-hidden="true" data-dot>
            .
          </span>
        </Link>
        <nav aria-label="Main" className={styles.links}>
          {topNavItems.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={styles.link}
              aria-current={isActivePath(pathname, href) ? "page" : undefined}
            >
              {label}
              <LinkPending />
            </Link>
          ))}
        </nav>
        <div className={styles.end}>
          {account ? (
            <AccountMenu account={account} />
          ) : (
            <Link href="/sign-in" className={styles.signIn}>
              Sign in
              <LinkPending />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
