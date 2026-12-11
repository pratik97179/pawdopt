"use client";

import { useState } from "react";
import { Showcase } from "../../showcase/Showcase";
import { Action } from "../../primitives/Action/Action";
import { Lightbox } from "./Lightbox";

const photos = [
  { src: "/seed/1477884213360-7e9d7dcc1e48-320.webp", alt: "A resting dog" },
  { src: "/seed/1477884213360-7e9d7dcc1e48-320.webp", alt: "The same dog again" },
];

/** Gallery entry for Lightbox. */
export function LightboxShowcase() {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <Showcase
      name="Lightbox"
      purpose="Full-screen photo viewer on the modal shell; pages with arrows, swipes and buttons."
      tokens={["color-ink-deep, ink-inverse", "motion-spring-liquid, gentle"]}
      keyboard={[
        ["ArrowLeft / ArrowRight", "previous / next photo"],
        ["Escape", "close"],
      ]}
      aria="dialog named Photos; the counter is a status region."
    >
      <Showcase.Example label="two photos">
        <div>
          <Action emphasis="secondary" icon="grid" onClick={() => setIndex(0)}>
            Show photos
          </Action>
          <Lightbox photos={photos} index={index} onIndexChange={setIndex} />
        </div>
      </Showcase.Example>
    </Showcase>
  );
}
