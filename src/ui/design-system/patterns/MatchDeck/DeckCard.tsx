import type { HTMLAttributes, Ref } from "react";
import Image from "next/image";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { Button } from "../../primitives/Button";
import { Pill } from "../../primitives/Pill";
import { FitReasons } from "../FitReasons";
import { WAITING_PILL_DAYS, type DeckCardData } from "./deckCard.utils";
import styles from "./MatchDeck.module.css";

/**
 * One pet in the deck: photo, waiting pill, name, detail line, reasons and link.
 * @param pet card content
 * @param position 0 for the top card, 1 and 2 stacked behind, "hide" beyond
 * @param index zero-based place in the deck
 * @param total number of cards in the deck
 * @param leaving true while the card animates out
 * @param innerRef ref to the card element
 * @param gesture pointer handlers for the top card
 */
export function DeckCard({
  pet,
  position,
  index,
  total,
  leaving = false,
  innerRef,
  gesture,
}: Readonly<{
  pet: DeckCardData;
  position: 0 | 1 | 2 | "hide";
  index: number;
  total: number;
  leaving?: boolean;
  innerRef?: Ref<HTMLElement>;
  gesture?: HTMLAttributes<HTMLElement>;
}>) {
  const top = position === 0;
  return (
    <article
      ref={innerRef}
      className={styles.card}
      data-pos={position}
      data-leaving={leaving ? "left" : undefined}
      {...gesture}
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}`}
      aria-hidden={top ? undefined : true}
      inert={top ? undefined : true}
    >
      {pet.photo && (
        <Image
          src={photoVariantPath(pet.photo.pathBase, 800)}
          alt={pet.photo.alt}
          fill
          draggable={false}
          sizes="(width >= 64rem) 30rem, (width >= 48rem) 26rem, 90vw"
          priority={top}
          className={styles.photo}
        />
      )}
      {pet.waitingDays >= WAITING_PILL_DAYS && (
        <span className={styles.wait}>
          <Pill variant="warm">Waiting {pet.waitingDays} days</Pill>
        </span>
      )}
      <div className={styles.over}>
        <h2 className="type-title-2">{pet.name}</h2>
        <p className={styles.line}>{pet.detail}</p>
        <FitReasons reasons={pet.reasons} />
        <div className={styles.meet}>
          <Button href={`/pets/${pet.id}`} size="md">
            Meet {pet.name}
          </Button>
        </div>
      </div>
    </article>
  );
}
