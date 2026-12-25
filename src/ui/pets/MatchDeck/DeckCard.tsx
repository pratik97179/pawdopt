import type { Ref } from "react";
import { FlipCard } from "@/ui/pets/FlipCard/FlipCard";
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
 * @param onTurn told when the card turns over and when it is back
 */
export function DeckCard({
  pet,
  position,
  index,
  total,
  innerRef,
  onTurn,
}: Readonly<{
  pet: DeckCardData;
  position: 0 | 1 | 2 | "hide";
  index: number;
  total: number;
  innerRef?: Ref<HTMLElement>;
  onTurn?: (turned: boolean) => void;
}>) {
  const front = position === 0;
  const tilt = position === "hide" ? 0 : TURNS[position];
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
      <FlipCard
        pet={pet}
        spot="deck"
        tilt={tilt}
        pin={{ size: "large" }}
        anchor="bottom"
        still={!front}
        onTurn={onTurn}
        face={(loose) => (
          <CardFace
            pet={pet}
            spot={front && !loose ? "deck" : undefined}
            turn={loose ? 0 : tilt}
            priority={front}
            blank={!front}
          />
        )}
      />
    </article>
  );
}
