"use client";

import { useState } from "react";
import { Action, type Intent } from "../../primitives/Action/Action";
import { TextInput } from "../../primitives/TextInput/TextInput";
import { Dialog } from "../Dialog/Dialog";
import { Field } from "../Field/Field";

type ConfirmDialogProps = Readonly<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  intent?: Intent;
  typeToConfirm?: string;
  onConfirm: () => void;
  onCancel: () => void;
}>;

/**
 * An alertdialog asking the user to confirm one action. Escape and the
 * cancel button cancel; a press on the scrim does nothing.
 * @param intent critical for destructive actions
 * @param typeToConfirm when set, confirm stays disabled until this is typed
 * @param onConfirm the user confirmed
 * @param onCancel the user backed out
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  intent = "neutral",
  typeToConfirm,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState("");
  const blocked = typeToConfirm !== undefined && typed !== typeToConfirm;
  const finish = (done: () => void) => () => {
    setTyped("");
    done();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={finish(onCancel)}
      role="alertdialog"
      title={title}
      description={description}
      actions={
        <>
          <Action emphasis="secondary" onClick={finish(onCancel)}>
            {cancelLabel}
          </Action>
          <Action intent={intent} disabled={blocked} onClick={finish(onConfirm)}>
            {confirmLabel}
          </Action>
        </>
      }
    >
      {typeToConfirm !== undefined ? (
        <Field label={`Type ${typeToConfirm} to confirm`}>
          <TextInput value={typed} onValueChange={setTyped} autoComplete="off" />
        </Field>
      ) : null}
    </Dialog>
  );
}
