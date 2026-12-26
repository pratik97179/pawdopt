"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { NavAccount } from "@/ui/features/layout/navAccount";
import { accountItems, TAG_BELLS } from "@/ui/features/layout/navItems";
import places from "@/ui/features/layout/Places.module.css";
import { useDismiss } from "@/ui/system/foundations/behaviours/useDismiss";
import { useFocusScope } from "@/ui/system/foundations/behaviours/useFocusScope";
import { useRovingFocus } from "@/ui/system/foundations/behaviours/useRovingFocus";
import { useSound } from "@/ui/system/foundations/behaviours/useSound";
import { useTopLayer } from "@/ui/system/foundations/behaviours/useTopLayer";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { usePresence } from "@/ui/system/foundations/motion/usePresence";
import { Avatar } from "@/ui/system/primitives/Avatar/Avatar";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import styles from "./AccountMenu.module.css";
import { letDown, pullUp } from "./badgeMotion";
import { Cord } from "./Cord";
import { SignOutPlace } from "./SignOutPlace";
import { Strap } from "./Strap";

/** The least room between the badge and the side of the screen, in px. */
const EDGE = 16;

/**
 * The signed-in user's name tag, which lets a name badge down on a cord with
 * their places on it as doodles. Esc, Tab and a press outside pull it back up;
 * arrows move between the doodles.
 * @param account the signed-in user and their sign-out action
 */
export function AccountMenu({ account }: Readonly<{ account: NavAccount }>) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const badge = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const motion = useMotionScope();
  const { onTransitionStart, playOnceMoving } = useSound(TAG_BELLS);
  const close = () => setOpen(false);

  const { mounted, leaving } = usePresence(open, () =>
    badge.current ? motion.run(badge.current, pullUp) : Promise.resolve(),
  );
  const layer = { ...useTopLayer(mounted), inert: leaving };

  useLayoutEffect(() => {
    const el = badge.current;
    if (!open || !el || !trigger.current) return;
    const { left, width } = trigger.current.getBoundingClientRect();
    const middle = document.documentElement.clientWidth - left - width / 2;
    el.style.right = `${Math.max(EDGE, middle - el.offsetWidth / 2)}px`;
    motion.play(el, letDown);
    playOnceMoving();
  }, [open, motion, playOnceMoving]);

  useRovingFocus(menu, open);
  useDismiss(open, {
    on: ["escape", "tab", "outside", "scroll", "resize"],
    inside: [badge, trigger],
    onDismiss: close,
  });
  useFocusScope(badge, open, {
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
        onTransitionStart={onTransitionStart}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        <span className={styles.hanging}>
          <Strap />
          <Avatar name={account.name} src={account.photo} aria-hidden />
        </span>
      </button>
      {mounted
        ? createPortal(
            <div {...layer}>
              <div ref={badge} className={styles.hung}>
                <Cord />
                <div className={styles.badge}>
                  <span className={styles.slot} />
                  <div className={styles.head}>
                    <Avatar name={account.name} src={account.photo} aria-hidden />
                    <p className={styles.name}>{account.name}</p>
                  </div>
                  <div
                    ref={menu}
                    role="menu"
                    aria-label="Account"
                    className={styles.menu}
                  >
                    {accountItems.map(({ href, label, sticker }) => (
                      <Link
                        key={href}
                        role="menuitem"
                        href={href}
                        className={places.place}
                        onClick={close}
                      >
                        <span className={places.art}>
                          <Sticker name={sticker} sizes="4rem" />
                        </span>
                        {label}
                      </Link>
                    ))}
                    <SignOutPlace role="menuitem" signOut={account.signOutAction} />
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
