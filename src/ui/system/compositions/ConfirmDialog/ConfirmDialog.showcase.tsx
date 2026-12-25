"use client";

import { useState } from "react";
import { Showcase } from "../../showcase/Showcase";
import { Action } from "../../primitives/Action/Action";
import { Row } from "../../primitives/Row/Row";
import { ConfirmDialog } from "./ConfirmDialog";

/** Gallery entry for ConfirmDialog. */
export function ConfirmDialogShowcase() {
  const [open, setOpen] = useState<"simple" | "typed" | null>(null);
  const close = () => setOpen(null);
  return (
    <Showcase
      name="ConfirmDialog"
      purpose="An alertdialog for one decision; optional type-to-confirm for destructive actions."
      tokens={["Dialog's tokens"]}
      keyboard={[["Escape", "cancel"]]}
      aria="role alertdialog; scrim presses do nothing."
    >
      <Showcase.Example label="confirm and type-to-confirm">
        <Row gap="group" wrap>
          <Action emphasis="secondary" onClick={() => setOpen("simple")}>
            Withdraw application
          </Action>
          <Action emphasis="secondary" intent="critical" onClick={() => setOpen("typed")}>
            Delete account
          </Action>
          <ConfirmDialog
            open={open === "simple"}
            title="Withdraw your application?"
            description="The shelter will be told you're no longer interested."
            confirmLabel="Withdraw"
            onConfirm={close}
            onCancel={close}
          />
          <ConfirmDialog
            open={open === "typed"}
            title="Delete your account?"
            description="Your applications and shortlist go with it."
            confirmLabel="Delete"
            intent="critical"
            typeToConfirm="DELETE"
            onConfirm={close}
            onCancel={close}
          />
        </Row>
      </Showcase.Example>
    </Showcase>
  );
}
