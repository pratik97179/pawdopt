import { useEffect, useLayoutEffect, useRef, type HTMLAttributes, type Ref, type RefObject } from "react";
import Image from "next/image";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { LeadPhoto } from "@/ui/pets/LeadPhoto/LeadPhoto";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import {
  MAX_FIT_REASONS,
  WAITING_PILL_DAYS,
  reasonIcon,
  type DeckCardData,
} from "./deckCard.utils";
import styles from "./MatchDeck.module.css";

/**
 * One pet in the deck as a photo print: photo, name and distance, with breed and age,
 * fit reasons as icon tiles and the days waiting revealed when the print opens.
 * @param pet card content
 * @param position 0 for the top card, 1 and 2 stacked behind, "hide" beyond
 * @param index zero-based place in the deck
 * @param total number of cards in the deck
 * @param leaving true while the card animates out
 * @param onLeft called once its leaving motion has finished
 * @param innerRef ref to the card element
 * @param gesture pointer handlers for the top card
 * @param open true when a tap has opened the print
 * @param onToggle called when the print is tapped
 */
export function DeckCard({
  pet,
  position,
  index,
  total,
  leaving = false,
  onLeft,
  innerRef,
  gesture,
  open = false,
  onToggle,
}: Readonly<{
  pet: DeckCardData;
  position: 0 | 1 | 2 | "hide";
  index: number;
  total: number;
  leaving?: boolean;
  onLeft?: () => void;
  innerRef?: Ref<HTMLElement>;
  gesture?: HTMLAttributes<HTMLElement>;
  open?: boolean;
  onToggle?: () => void;
}>) {
  const own = useRef<HTMLElement | null>(null);
  const latest = useRef(onLeft);
  useLayoutEffect(() => {
    latest.current = onLeft;
  });

  useEffect(() => {
    const card = own.current;
    if (!leaving || !card) return;
    let live = true;
    void Promise.allSettled(card.getAnimations().map((motion) => motion.finished)).then(() => {
      if (live) latest.current?.();
    });
    return () => {
      live = false;
    };
  }, [leaving]);

  const attach = (node: HTMLElement | null) => {
    own.current = node;
    if (typeof innerRef === "function") innerRef(node);
    else if (innerRef) (innerRef as RefObject<HTMLElement | null>).current = node;
  };

  const top = position === 0 && !leaving;
  const tiles = pet.reasons.slice(0, MAX_FIT_REASONS).flatMap((reason) => {
    const icon = reasonIcon(reason);
    return icon ? [{ reason, icon }] : [];
  });
  return (
    <article
      ref={attach}
      className={styles.card}
      data-pos={position}
      data-leaving={leaving ? "left" : undefined}
      data-open={open || undefined}
      {...gesture}
      onClick={onToggle}
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}`}
      aria-hidden={top ? undefined : true}
      inert={top ? undefined : true}
    >
      <div className={styles.photo}>
        {pet.photo && (
          <LeadPhoto petId={pet.id} spot="deck">
            <Image
              src={photoVariantPath(pet.photo.pathBase, 800)}
              alt={pet.photo.alt}
              fill
              draggable={false}
              sizes="(width >= 48rem) 27rem, 90vw"
              priority={top}
            />
          </LeadPhoto>
        )}
      </div>
      <div className={styles.caption}>
        <div className={styles.title}>
          <h2>{pet.name}</h2>
          <span>
            <Icon name="pin" size={14} />
            {pet.distance}
          </span>
        </div>
        <div className={styles.info}>
          <p className={styles.about}>{pet.about}</p>
          {tiles.length > 0 && (
            <ul aria-label="Why it fits" className={styles.traits}>
              {tiles.map(({ reason, icon }) => (
                <li key={reason}>
                  <Icon name={icon} size={22} />
                  {reason}
                </li>
              ))}
            </ul>
          )}
          {pet.waitingDays >= WAITING_PILL_DAYS && (
            <p className={styles.wait}>
              <strong>{pet.waitingDays} days</strong> waiting for a home
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
