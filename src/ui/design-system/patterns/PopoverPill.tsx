"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import styles from "./PopoverPill.module.css";

/**
 * Small pill that opens a panel of options under it. Shows the chosen value when one is
 * set. Closes on Escape or on a click outside.
 * @param label the filter's name, shown when nothing is chosen
 * @param value the chosen value's label, or null
 * @param children the options shown in the panel
 */
export function PopoverPill({
  label,
  value,
  children,
}: Readonly<{ label: string; value: string | null; children: ReactNode }>) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className={styles.root}>
      <button
        ref={button}
        type="button"
        className={styles.trigger}
        data-set={value !== null || undefined}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={value ? `${label}: ${value}` : label}
        onClick={() => setOpen(!open)}
      >
        {value ?? label}
        <Icon name="chevron-down" size={14} />
      </button>
      <div
        id={panelId}
        role="dialog"
        aria-label={label}
        className={styles.panel}
        hidden={!open}
      >
        {children}
      </div>
    </div>
  );
}
