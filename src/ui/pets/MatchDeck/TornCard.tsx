import { CardBack } from "@/ui/pets/FlipCard/CardBack";
import { CardFace } from "./CardFace";
import { PILE_TURNS, type DeckCardData } from "./deckCard.utils";
import styles from "./TornCard.module.css";

/**
 * A card just torn off its pin: the print drops away and fades, and the scrap
 * left under the pin follows. Decorative; the deck has already moved on.
 * @param pet the card's content
 * @param turned whether its back was showing
 * @param onGone called once both pieces are out of sight
 */
export function TornCard({
  pet,
  turned,
  onGone,
}: Readonly<{ pet: DeckCardData; turned: boolean; onGone: () => void }>) {
  const face = turned ? (
    <div className={styles.back}>
      <CardBack pet={pet} />
    </div>
  ) : (
    <CardFace pet={pet} turn={PILE_TURNS[0]} />
  );
  return (
    <div className={styles.torn} aria-hidden="true" inert>
      <div className={styles.body}>{face}</div>
      <div
        className={styles.scrap}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) onGone();
        }}
      >
        {face}
      </div>
    </div>
  );
}
