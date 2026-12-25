"use client";

import type { AriaRole, ReactNode } from "react";
import { createPortal } from "react-dom";
import type { useModal } from "./useModal";
import styles from "./Modal.module.css";

type Naming = Readonly<
  | { "aria-labelledby": string; "aria-label"?: undefined }
  | { "aria-label": string; "aria-labelledby"?: undefined }
>;

/**
 * The modal's top-layer `<dialog>`: a scrim over the page, then the panel,
 * which paints above it. The dialog carries the role and accessible name;
 * the native Escape close is cancelled, since `useModal` owns dismissal.
 * @param modal what `useModal` returned
 * @param role dialog, or alertdialog for a decision that needs an answer
 * @param tone scrim strength: veil over the page, or solid for full-screen media
 * @param children the panel, which takes `modal.panel` as its ref
 */
export function ModalLayer({
  modal,
  role = "dialog",
  tone = "veil",
  describedBy,
  children,
  ...naming
}: Naming &
  Readonly<{
    modal: ReturnType<typeof useModal>;
    role?: Extract<AriaRole, "dialog" | "alertdialog">;
    tone?: "veil" | "solid";
    describedBy?: string;
    children: ReactNode;
  }>) {
  const { className, ...layer } = modal.layer;
  return createPortal(
    <dialog
      {...layer}
      {...naming}
      role={role === "alertdialog" ? role : undefined}
      aria-describedby={describedBy}
      className={`${className} ${styles.modal}`}
      onCancel={(event) => event.preventDefault()}
    >
      <div
        ref={modal.scrim}
        className={styles.scrim}
        data-tone={tone}
        aria-hidden="true"
      />
      {children}
    </dialog>,
    document.body,
  );
}
