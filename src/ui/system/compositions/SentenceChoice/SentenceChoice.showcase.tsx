"use client";

import { Showcase } from "../../showcase/Showcase";
import { Text } from "../../primitives/Text/Text";
import { SentenceChoice } from "./SentenceChoice";

const homes = [
  { value: "flat", label: "a flat", sticker: "flat" },
  { value: "house", label: "a house with a garden", sticker: "garden" },
] as const;

/** Gallery entry for SentenceChoice. */
export function SentenceChoiceShowcase() {
  return (
    <Showcase
      name="SentenceChoice"
      purpose="A word slot inside a sentence: a halo blurs the page and the choices burst out as photo cards."
      tokens={[
        "sticker-*, mat-*",
        "material-print, material-print-picked",
        "motion-spring-liquid (scatter, gather)",
      ]}
      keyboard={[
        ["Enter / Space", "open; on a card: pick and close"],
        ["← → ↑ ↓", "move between cards"],
        ["Escape", "close, focus back on the word"],
        ["Tab", "close and move on"],
      ]}
      aria="Button with aria-haspopup=listbox and aria-expanded; cards are options with aria-selected."
    >
      <Showcase.Example label="in a sentence">
        <Text role="sentence">
          I live in{" "}
          <SentenceChoice label="Home" choices={homes} defaultValue="flat" />.
        </Text>
      </Showcase.Example>
    </Showcase>
  );
}
