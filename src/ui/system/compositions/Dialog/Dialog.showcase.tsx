"use client";

import { useState } from "react";
import { Showcase } from "../../showcase/Showcase";
import { Action } from "../../primitives/Action/Action";
import { Dialog } from "./Dialog";

/** Gallery entry for Dialog. */
export function DialogShowcase() {
  const [open, setOpen] = useState(false);
  return (
    <Showcase
      name="Dialog"
      purpose="A centred modal card on a native showModal dialog; the page goes inert and the exit plays after it answers again."
      tokens={["color-card, veil", "round-card", "shadow-pop", "motion-spring-liquid, gentle"]}
      keyboard={[
        ["Escape", "close, focus returns to the opener"],
        ["Tab", "cycles inside the dialog"],
      ]}
      aria="role dialog, labelled by its title, described by its description; alertdialog ignores scrim presses."
    >
      <Showcase.Example label="dialog">
        <div>
          <Action emphasis="secondary" onClick={() => setOpen(true)}>
            Open dialog
          </Action>
          <Dialog
            open={open}
            onOpenChange={setOpen}
            title="Meet Biscuit"
            description="Visits run about an hour at the shelter."
            actions={<Action onClick={() => setOpen(false)}>Got it</Action>}
          />
        </div>
      </Showcase.Example>
    </Showcase>
  );
}
