"use client";

import { Pin } from "@/ui/system/primitives/Pin/Pin";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { Print } from "@/ui/system/primitives/Print/Print";
import { DeckActions } from "./DeckActions";
import { DeckHint } from "./DeckHint";
import { PILE_TURNS } from "./deckCard.utils";
import styles from "./MatchDeck.module.css";

const ignore = () => {};

/** The pinned cards and their buttons, while the first pet's photo and name load. */
export function DeckSkeleton() {
  return (
    <div className={styles.column} role="status" aria-label="Loading pets">
      <div className={styles.deck} data-deck>
        <div className={styles.card} data-pos="2">
          <Print turn={PILE_TURNS[2]} mat="plain" media={null} />
        </div>
        <div className={styles.card} data-pos="1">
          <Print turn={PILE_TURNS[1]} mat="plain" media={null} />
        </div>
        <div className={styles.card} data-pos="0">
          <Print turn={PILE_TURNS[0]} media={<Placeholder height="100%" />}>
            <div className={styles.blank}>
              <Placeholder width="45%" height="1.5rem" />
            </div>
          </Print>
        </div>
        <Pin size="large" />
      </div>
      <DeckHint />
      <div inert>
        <DeckActions onPass={ignore} meet={null} onMeet={ignore} />
      </div>
    </div>
  );
}
