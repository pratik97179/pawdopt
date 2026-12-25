"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useDismiss } from "@/ui/system/foundations/behaviours/useDismiss";
import { pullNextPage } from "@/ui/system/foundations/motion/pull";
import type { Mat } from "@/ui/system/foundations/tokens/tokens";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { LinkPending } from "./LinkPending";
import { isActivePath, tabItems, yourItems } from "./navItems";
import styles from "./TabBar.module.css";
import { useTabSlide } from "./useTabSlide";

const TURNS = [-1.2, 0.8, -0.6, 1.1, -0.9] as const;

const look = (tint: Mat, index: number) =>
  ({ "--tab-tint": `var(--mat-${tint})`, "--tab-turn": `${TURNS[index]}deg` }) as CSSProperties;

/**
 * Bottom navigation on phones: loose divider tabs, as in a file. The tab of the page in view
 * stands taller, and opening another pulls its page up from below. A thumb can also slide along
 * the tabs and let go on one. "You" opens a drawer with the viewer's own places.
 */
export function TabBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const you = useRef<HTMLButtonElement>(null);
  const slide = useTabSlide();

  useEffect(() => setOpen(false), [pathname]);
  useDismiss(open, {
    on: ["escape", "outside", "scroll"],
    inside: [bar],
    onDismiss: (reason) => {
      setOpen(false);
      if (reason === "escape") you.current?.focus();
    },
  });

  const yours = yourItems.some(({ href }) => isActivePath(pathname, href));
  const follow = (href: string) => {
    setOpen(false);
    if (href !== pathname) pullNextPage();
  };

  return (
    <nav ref={bar} aria-label="Main" className={styles.bar}>
      <div className={styles.tabs} {...slide}>
        {tabItems.map(({ label, href, sticker, tint }, index) => {
          const active = isActivePath(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={styles.tab}
              style={look(tint, index)}
              draggable={false}
              data-tab
              data-here={(active && !open) || undefined}
              aria-current={active ? "page" : undefined}
              onClick={() => follow(href)}
            >
              <span className={styles.doodle}>
                <Sticker name={sticker} sizes="3rem" />
              </span>
              {label}
              <LinkPending />
            </Link>
          );
        })}
        <button
          ref={you}
          type="button"
          className={styles.tab}
          style={look("lilac", tabItems.length)}
          data-tab
          data-here={yours || open || undefined}
          aria-expanded={open}
          aria-controls="your-places"
          onClick={() => setOpen(!open)}
        >
          <span className={styles.doodle}>
            <Sticker name="profile" sizes="3rem" />
          </span>
          You
        </button>
      </div>
      <div
        id="your-places"
        className={styles.drawer}
        data-open={open || undefined}
        inert={!open}
      >
        {yourItems.map(({ label, href, sticker }) => (
          <Link
            key={href}
            href={href}
            className={styles.place}
            aria-current={isActivePath(pathname, href) ? "page" : undefined}
            onClick={() => follow(href)}
          >
            <span className={styles.art}>
              <Sticker name={sticker} sizes="4rem" />
            </span>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
