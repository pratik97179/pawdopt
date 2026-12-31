"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useDismiss } from "@/ui/system/foundations/behaviours/useDismiss";
import { useSound } from "@/ui/system/foundations/behaviours/useSound";
import { pullNextPage } from "@/ui/system/foundations/motion/pull";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { useTapsInMotion } from "@/ui/system/foundations/motion/useTapsInMotion";
import type { Mat } from "@/ui/system/foundations/tokens/tokens";
import { swing } from "@/ui/features/auth/badgeMotion";
import { SignOutPlace } from "@/ui/features/auth/SignOutPlace";
import { Avatar } from "@/ui/system/primitives/Avatar/Avatar";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { LinkPending } from "./LinkPending";
import type { NavAccount } from "./navAccount";
import { isActivePath, TAG_BELLS, tabItems, topNavItems, yourItems } from "./navItems";
import places from "./Places.module.css";
import styles from "./TabBar.module.css";
import { useTabSlide } from "./useTabSlide";

const TURNS = [-1.2, 0.8, -0.6, 1.1, -0.9] as const;

const look = (tint: Mat, index: number) =>
  ({
    "--tab-tint": `var(--mat-${tint})`,
    "--tab-lettering": `var(--lettering-${tint})`,
    "--tab-turn": `${TURNS[index]}deg`,
  }) as CSSProperties;

/**
 * Bottom navigation on phones: loose divider tabs, as in a file. The tab of the page in view
 * stands taller, and opening another pulls its page up from below. A thumb can also slide along
 * the tabs and let go on one. "You" opens a drawer with the viewer's own places.
 * @param account the signed-in user; the drawer offers to sign in without one
 */
export function TabBar({ account }: Readonly<{ account?: NavAccount }>) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const you = useRef<HTMLButtonElement>(null);
  const slide = useTabSlide();
  const tag = useRef<HTMLSpanElement>(null);
  const motion = useMotionScope();
  const bells = useSound(TAG_BELLS);

  useTapsInMotion(bar);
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
    if (href !== pathname) pullNextPage(href);
  };

  return (
    <nav ref={bar} aria-label="Main" className={styles.bar}>
      <div className={styles.tabs} {...slide}>
        {tabItems.map(({ label, href, sticker, tint }, index) => {
          const active = !yours && isActivePath(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              prefetch={topNavItems.some((item) => item.href === href) || undefined}
              className={styles.tab}
              style={look(tint, index)}
              draggable={false}
              data-tab
              data-here={active || undefined}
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
          onTransitionStart={bells.onTransitionStart}
          onClick={() => {
            motion.play(tag.current!, swing);
            bells.playOnceMoving();
            setOpen(!open);
          }}
        >
          <span className={styles.doodle}>
            <span ref={tag} className={styles.tag}>
              {account ? (
                <Avatar name={account.name} src={account.photo} aria-hidden />
              ) : (
                <span className={styles.guest}>
                  <Sticker name="profile" sizes="3rem" />
                </span>
              )}
            </span>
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
        {account ? (
          <p className={styles.who}>
            <Avatar name={account.name} src={account.photo} aria-hidden />
            {account.name}
          </p>
        ) : null}
        {yourItems.map(({ label, href, sticker }) => (
          <Link
            key={href}
            href={href}
            className={places.place}
            aria-current={isActivePath(pathname, href) ? "page" : undefined}
            onClick={() => follow(href)}
          >
            <span className={places.art}>
              <Sticker name={sticker} sizes="4rem" />
            </span>
            {label}
          </Link>
        ))}
        {account ? (
          <SignOutPlace signOut={account.signOutAction} />
        ) : (
          <Link href="/sign-in" className={places.place} onClick={() => follow("/sign-in")}>
            <span className={places.art}>
              <Sticker name="door" sizes="4rem" />
            </span>
            Sign in
          </Link>
        )}
      </div>
    </nav>
  );
}
