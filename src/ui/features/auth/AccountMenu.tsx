"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { NavAccount } from "@/ui/design-system/layout/navAccount";
import { Avatar } from "@/ui/design-system/primitives/Avatar";
import styles from "./AccountMenu.module.css";

/**
 * Avatar button that opens the signed-in user's menu.
 * Esc and click-outside close it and return focus to the avatar; arrows move between items.
 * @param account the signed-in user and their sign-out action
 */
export function AccountMenu({ account }: Readonly<{ account: NavAccount }>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const items = () =>
    Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );

  useEffect(() => {
    if (!open) return;
    items()[0]?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onMenuKeyDown = (event: React.KeyboardEvent) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const move = (to: number) => {
      event.preventDefault();
      list[(to + list.length) % list.length]?.focus();
    };
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") move(index + 1);
    else if (event.key === "ArrowUp") move(index - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(list.length - 1);
    else if (event.key === "Tab") setOpen(false);
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <Avatar name={account.name} size={40} decorative />
      </button>
      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Account"
          className={styles.menu}
          onKeyDown={onMenuKeyDown}
        >
          <p className={styles.name}>{account.name}</p>
          {account.role === "shelter_staff" && (
            <Link
              role="menuitem"
              href="/shelter"
              className={styles.item}
              onClick={() => setOpen(false)}
            >
              Shelter dashboard
            </Link>
          )}
          <Link
            role="menuitem"
            href="/settings"
            className={styles.item}
            onClick={() => setOpen(false)}
          >
            Settings
          </Link>
          <form action={account.signOutAction}>
            <button type="submit" role="menuitem" className={styles.item}>
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
