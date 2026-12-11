"use client";

import { Showcase } from "../../showcase/Showcase";
import { Action } from "../../primitives/Action/Action";
import { Row } from "../../primitives/Row/Row";
import { toast } from "./toast";

/** Gallery entry for the Toaster. */
export function ToasterShowcase() {
  return (
    <Showcase
      name="Toaster"
      purpose="Short messages from toast(); five seconds each, three at most, swipe sideways to dismiss. Never takes focus."
      tokens={["color-ink, ink-inverse", "round-card", "depth-notice", "motion-spring-liquid, snappy"]}
      aria="One polite live region (role status) holds every toast."
    >
      <Showcase.Example label="plain and with undo">
        <Row gap="group" wrap>
          <Action emphasis="secondary" onClick={() => toast("Saved to your shortlist")}>
            Show toast
          </Action>
          <Action
            emphasis="secondary"
            onClick={() =>
              toast("Removed from your shortlist", {
                action: { label: "Undo", onAction: () => toast("Back on your shortlist") },
              })
            }
          >
            Show toast with undo
          </Action>
        </Row>
      </Showcase.Example>
    </Showcase>
  );
}
