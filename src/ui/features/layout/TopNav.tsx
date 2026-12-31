"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { AccountMenu } from "@/ui/features/auth/AccountMenu";
import { preloadMap } from "@/ui/features/map/preloadMap";
import { useTapsInMotion } from "@/ui/system/foundations/motion/useTapsInMotion";
import { Action } from "@/ui/system/primitives/Action/Action";
import { LinkPending } from "./LinkPending";
import type { NavAccount } from "./navAccount";
import { isActivePath, topNavItems } from "./navItems";
import { Wordmark } from "./Wordmark";
import styles from "./TopNav.module.css";

/**
 * Sticky header of cut-out stickers: wordmark, centred section links and the sign-in button or account menu.
 * On a phone the TabBar takes over the section links and the account, and Discover puts its
 * location where the sign-in button is.
 */
export function TopNav({ account }: Readonly<{ account?: NavAccount }>) {
  const pathname = usePathname();
  const bar = useRef<HTMLElement>(null);
  useTapsInMotion(bar);
  useEffect(preloadMap, []);
  return (
    <header ref={bar} className={styles.nav}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} data-brand>
          <Wordmark />
        </Link>
        <nav aria-label="Main" className={styles.links}>
          {topNavItems.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              prefetch
              className={`${styles.link} cutout`}
              aria-current={isActivePath(pathname, href) ? "page" : undefined}
            >
              {label}
              <LinkPending />
            </Link>
          ))}
        </nav>
        <div className={styles.end} data-on-phones={(!account && pathname !== "/") || undefined}>
          {account ? (
            <AccountMenu account={account} />
          ) : (
            <Action href="/sign-in" size="small" tint="sky">
              Sign in
              <LinkPending />
            </Action>
          )}
        </div>
      </div>
    </header>
  );
}
