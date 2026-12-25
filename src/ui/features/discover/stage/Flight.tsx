"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import type { DeckCardData } from "@/ui/pets/MatchDeck/deckCard.utils";
import styles from "./Flight.module.css";
import { PetHolder } from "./PetHolder";

export type Leaving = Readonly<{ pet: DeckCardData; to: "pile" | "away" }>;

const FLIGHT_MS = 620;
/** Size of a stamp against the pet it is made of. */
const STAMP = 0.27;

/**
 * A pet that has just left the middle: a hearted one shrinks into the pile, any other is thrown off
 * the page. Decorative; the page has already moved on.
 * @param leaving the pet and where it goes
 * @param pile the pile of stamps
 * @param onGone called once it has arrived
 */
export function Flight({
  leaving: { pet, to },
  pile,
  onGone,
}: Readonly<{
  leaving: Leaving;
  pile: RefObject<HTMLElement | null>;
  onGone: () => void;
}>) {
  const holder = useRef<HTMLDivElement>(null);
  const gone = useRef(onGone);
  useLayoutEffect(() => {
    gone.current = onGone;
  });

  useLayoutEffect(() => {
    const el = holder.current!;
    const from = el.getBoundingClientRect();
    const at = pile.current!.getBoundingClientRect();
    const dx = at.left + at.width / 2 - from.left - from.width / 2;
    const dy = at.bottom - from.bottom;
    const flight =
      to === "pile"
        ? el.animate(
            [
              { transform: "none" },
              {
                transform: `translate(${dx - from.width * 0.08}px, ${from.height * -0.3}px) scale(${(1 + STAMP) / 2}) rotate(-9deg)`,
                offset: 0.5,
                easing: "cubic-bezier(.5,0,.9,.6)",
              },
              { transform: `translate(${dx}px, ${dy}px) scale(${STAMP})` },
            ],
            { duration: FLIGHT_MS, easing: "cubic-bezier(.2,.6,.4,1)", fill: "forwards" },
          )
        : el.animate(
            [
              { transform: "none" },
              { transform: `translate(${from.width * -0.08}px, 0) rotate(-5deg)`, offset: 0.25 },
              { transform: `translate(${innerWidth - from.left + from.width * 0.2}px, 0) rotate(9deg)` },
            ],
            { duration: FLIGHT_MS, easing: "cubic-bezier(.5,0,.8,.5)", fill: "forwards" },
          );
    flight.onfinish = () => gone.current();
    return () => flight.cancel();
  }, [to, pile]);

  return (
    <div ref={holder} className={styles.flight} aria-hidden="true" inert>
      <PetHolder pet={pet} />
    </div>
  );
}
