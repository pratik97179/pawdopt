"use client";

import { useId, type ReactNode } from "react";
import { Row } from "../../primitives/Row/Row";
import { Text } from "../../primitives/Text/Text";
import { ModalLayer } from "../modal/ModalLayer";
import { useModal } from "../modal/useModal";
import styles from "./Dialog.module.css";

type DialogProps = Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  role?: "dialog" | "alertdialog";
  actions?: ReactNode;
  children?: ReactNode;
}>;

/**
 * A centred modal card. Escape closes it; a press on the scrim closes a
 * dialog but not an alertdialog, which waits for an answer. Focus is trapped
 * inside and returns to the opener on close.
 * @param open whether it is shown
 * @param onOpenChange receives false when the user dismisses it
 * @param title heading, and the dialog's accessible name
 * @param description supporting line, and the accessible description
 * @param role alertdialog for a decision the user must make
 * @param actions buttons along the bottom, the main one last
 * @param children extra content between the description and the actions
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  role = "dialog",
  actions,
  children,
}: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const modal = useModal(open, {
    onClose: () => onOpenChange(false),
    dismiss: role === "alertdialog" ? ["escape"] : ["escape", "outside"],
    enter: "zoomIn",
    exit: "zoomOut",
  });
  if (!modal.mounted) return null;

  return (
    <ModalLayer
      modal={modal}
      role={role}
      aria-labelledby={titleId}
      describedBy={description ? descriptionId : undefined}
    >
      <div ref={modal.panel} className={styles.panel}>
        <Text role="heading" as="h2" id={titleId}>
          {title}
        </Text>
        {description ? (
          <Text role="body" tone="ink-soft" id={descriptionId}>
            {description}
          </Text>
        ) : null}
        {children}
        {actions ? (
          <Row gap="group" justify="end" wrap>
            {actions}
          </Row>
        ) : null}
      </div>
    </ModalLayer>
  );
}
