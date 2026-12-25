"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import type { NavAccount } from "@/ui/features/layout/navAccount";
import { useDismiss } from "@/ui/system/foundations/behaviours/useDismiss";
import { useFocusScope } from "@/ui/system/foundations/behaviours/useFocusScope";
import { useRovingFocus } from "@/ui/system/foundations/behaviours/useRovingFocus";
import { useTopLayer } from "@/ui/system/foundations/behaviours/useTopLayer";
import {
  growFrom,
  presets,
  shrinkInto,
} from "@/ui/system/foundations/motion/presets";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { usePresence } from "@/ui/system/foundations/motion/usePresence";
import { Avatar } from "@/ui/system/primitives/Avatar/Avatar";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import styles from "./AccountMenu.module.css";
import rows from "./AccountRow.module.css";
import { SignOutLabel } from "./SignOutLabel";

/** How far the card's frame sits outside the avatar it grows from, in rem. */
const FRAME_REM = 0.625;
/** The least room between the card and the top of the screen, in rem. */
const EDGE_REM = 0.25;

const LINKS = [
  { href: "/pets/new", label: "List a pet", icon: "plus" },
  { href: "/my-pets", label: "My pets", icon: "paw" },
  { href: "/settings", label: "Settings", icon: "settings" },
] as const;

/**
 * Avatar button that grows into the signed-in user's card, the way the
 * location pill does: the avatar stays put as the card's corner and the card
 * shrinks back into it. Esc, Tab and a press outside close it; arrows move
 * between items.
 * @param account the signed-in user and their sign-out action
 */
export function AccountMenu({ account }: Readonly<{ account: NavAccount }>) {
  const [open, setOpen] = useState(false);
  const [signingOut, startSignOut] = useTransition();
  const trigger = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const motion = useMotionScope();
  const close = () => setOpen(false);

  const { mounted, leaving } = usePresence(open, () => {
    const el = card.current;
    if (!el || !trigger.current) return Promise.resolve();
    return Promise.all([
      motion.run(el, shrinkInto(trigger.current.getBoundingClientRect())),
      motion.run(el, presets.fadeOut),
    ]);
  });
  const layer = { ...useTopLayer(mounted), inert: leaving };

  useLayoutEffect(() => {
    const el = card.current;
    if (!open || !el || !trigger.current) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const from = trigger.current.getBoundingClientRect();
    el.style.top = `${Math.max(EDGE_REM * rem, from.top - FRAME_REM * rem)}px`;
    el.style.right = `${document.documentElement.clientWidth - from.right - FRAME_REM * rem}px`;
    motion.play(el, growFrom(from));
    motion.play(el, presets.fadeIn);
    void motion.stagger([...(menu.current?.children ?? [])], presets.rise, {
      step: "tight",
    });
  }, [open, motion]);

  useRovingFocus(menu, open);
  useDismiss(open, {
    on: ["escape", "tab", "outside", "scroll", "resize"],
    inside: [card, trigger],
    onDismiss: close,
  });
  useFocusScope(card, open, {
    initial: () => menu.current?.querySelector<HTMLElement>("[role=menuitem]"),
    restore: () => trigger.current,
  });

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        <Avatar name={account.name} src={account.photo} aria-hidden />
      </button>
      {mounted
        ? createPortal(
            <div {...layer}>
              <div ref={card} className={styles.card}>
                <div className={styles.head}>
                  <p className={styles.name}>{account.name}</p>
                  <button
                    type="button"
                    tabIndex={-1}
                    className={styles.trigger}
                    aria-label="Close account menu"
                    onClick={close}
                  >
                    <Avatar name={account.name} src={account.photo} aria-hidden />
                  </button>
                </div>
                <div
                  ref={menu}
                  role="menu"
                  aria-label="Account"
                  className={styles.menu}
                >
                  {LINKS.map(({ href, label, icon }) => (
                    <Link
                      key={href}
                      role="menuitem"
                      href={href}
                      className={rows.row}
                      onClick={close}
                    >
                      <span className={rows.glyph}>
                        <Icon name={icon} size={20} />
                      </span>
                      {label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    role="menuitem"
                    className={rows.row}
                    aria-busy={signingOut || undefined}
                    onClick={() => {
                      if (!signingOut) startSignOut(account.signOutAction);
                    }}
                  >
                    <SignOutLabel busy={signingOut} />
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
