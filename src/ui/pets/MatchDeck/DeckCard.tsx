import type { Ref } from "react";
import { CardFace } from "./CardFace";
import type { DeckCardData } from "./deckCard.utils";
import styles from "./MatchDeck.module.css";

/** Tilt of the card in each place, front first. */
const TURNS = [-1, 3.5, -4] as const;

/**
 * One pet in the deck: the front card, one of the two showing behind it, or
 * out of sight further back.
 * @param pet card content
 * @param position 0 for the front card, 1 and 2 behind it, "hide" beyond
 * @param index zero-based place in the deck
 * @param total number of cards in the deck
 * @param innerRef ref to the card element
 * @param open true while the card shows its details
 * @param onToggle called when the front card is clicked
 * @param onProfile called as its profile link is followed
 */
export function DeckCard({
  pet,
  position,
  index,
  total,
  innerRef,
  open = false,
  onToggle,
  onProfile,
}: Readonly<{
  pet: DeckCardData;
  position: 0 | 1 | 2 | "hide";
  index: number;
  total: number;
  innerRef?: Ref<HTMLElement>;
  open?: boolean;
  onToggle?: () => void;
  onProfile?: () => void;
}>) {
  const front = position === 0;
  return (
    <article
      ref={innerRef}
      className={styles.card}
      data-pos={position}
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}`}
      aria-hidden={front ? undefined : true}
      inert={front ? undefined : true}
    >
      <CardFace
        pet={pet}
        spot={front ? "deck" : undefined}
        turn={position === "hide" ? 0 : TURNS[position]}
        priority={front}
        blank={!front}
        open={open}
        onToggle={onToggle}
        onProfile={onProfile}
      />
    </article>
  );
}
