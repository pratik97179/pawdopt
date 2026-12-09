import { EmptyState } from "../EmptyState";
import { Skeleton } from "../../primitives/Skeleton";
import { DeckCard } from "./DeckCard";
import type { DeckCardData } from "./deckCard.utils";
import styles from "./MatchDeck.module.css";

/**
 * Stack of the best-fitting pets: the top card in front, two offset behind.
 * @param cards pets in rank order
 * @param busy marks the deck as updating while new matches load
 */
export function MatchDeck({
  cards,
  busy = false,
}: Readonly<{ cards: readonly DeckCardData[]; busy?: boolean }>) {
  if (cards.length === 0) {
    return (
      <div className={styles.column}>
        <EmptyState message="No pets fit that yet. Try a wider area or a different home." />
      </div>
    );
  }
  return (
    <div className={styles.column}>
      <div
        className={styles.deck}
        role="group"
        aria-roledescription="carousel"
        aria-label="Pets that fit"
        aria-busy={busy || undefined}
        data-busy={busy || undefined}
      >
        {cards.map((pet, index) => (
          <DeckCard
            key={pet.id}
            pet={pet}
            position={index < 3 ? (index as 0 | 1 | 2) : "hide"}
            index={index}
            total={cards.length}
          />
        ))}
      </div>
    </div>
  );
}

/** Placeholder card shown while the first matches load. */
export function DeckSkeleton() {
  return (
    <div className={styles.column} aria-busy="true">
      <div className={styles.deck}>
        <div className={styles.card} data-pos="0">
          <Skeleton height="100%" />
        </div>
      </div>
    </div>
  );
}
