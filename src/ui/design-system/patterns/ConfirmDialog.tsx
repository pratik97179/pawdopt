"use client";

import { useId, useState } from "react";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Field } from "@/ui/system/compositions/Field/Field";
import { TextInput } from "@/ui/system/primitives/TextInput/TextInput";
import styles from "./Dialog.module.css";
import { useModalDialog } from "./useModalDialog";

type Props = Readonly<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  typeToConfirm?: string;
  onConfirm: () => void;
  onCancel: () => void;
}>;

/**
 * Modal confirmation on a native dialog; Esc cancels and focus returns to the trigger.
 * @param typeToConfirm When set, the confirm button stays disabled until this text is typed.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = false,
  typeToConfirm,
  onConfirm,
  onCancel,
}: Props) {
  const ref = useModalDialog(open, onCancel);
  const titleId = useId();
  const descriptionId = useId();
  const [typed, setTyped] = useState("");
  const reset = (done: () => void) => () => {
    setTyped("");
    done();
  };
  const blocked = typeToConfirm !== undefined && typed !== typeToConfirm;

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <h2 id={titleId} className="type-title-3">
        {title}
      </h2>
      <p id={descriptionId} className={styles.description}>
        {description}
      </p>
      {typeToConfirm !== undefined && (
        <Field label={`Type ${typeToConfirm} to confirm`}>
          <TextInput
            value={typed}
            onValueChange={setTyped}
            autoComplete="off"
          />
        </Field>
      )}
      <div className={styles.actions}>
        <Action emphasis="secondary" onClick={reset(onCancel)}>
          {cancelLabel}
        </Action>
        <Action
          intent={destructive ? "critical" : "neutral"}
          disabled={blocked}
          onClick={reset(onConfirm)}
        >
          {confirmLabel}
        </Action>
      </div>
    </dialog>
  );
}
