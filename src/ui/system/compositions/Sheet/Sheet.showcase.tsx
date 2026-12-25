"use client";

import { useState } from "react";
import { Showcase } from "../../showcase/Showcase";
import { Action } from "../../primitives/Action/Action";
import { Text } from "../../primitives/Text/Text";
import { Sheet } from "./Sheet";

/** Gallery entry for Sheet. */
export function SheetShowcase() {
  const [open, setOpen] = useState(false);
  return (
    <Showcase
      name="Sheet"
      purpose="A modal panel on the side edge, the bottom edge on compact screens; drag the grip down to close on touch."
      tokens={["color-card, veil", "round-card", "shadow-pop", "motion-spring-liquid, gentle"]}
      keyboard={[["Escape", "close"], ["Tab", "cycles inside the sheet"]]}
      aria="role dialog labelled by its title; the close button is the non-drag equivalent."
    >
      <Showcase.Example label="sheet">
        <div>
          <Action emphasis="secondary" onClick={() => setOpen(true)}>
            Open sheet
          </Action>
          <Sheet open={open} onOpenChange={setOpen} title="Filters">
            <Text role="body">Filter controls go here.</Text>
          </Sheet>
        </div>
      </Showcase.Example>
    </Showcase>
  );
}
