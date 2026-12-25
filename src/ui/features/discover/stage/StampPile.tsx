"use client";

import { useRef, useState, type CSSProperties, type Ref } from "react";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import type { DeckCardData } from "@/ui/pets/MatchDeck/deckCard.utils";
import { useDismiss } from "@/ui/system/foundations/behaviours/useDismiss";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { Stamp } from "./Stamp";
import styles from "./StampPile.module.css";

/** Stamps in the pile; the count beside it covers every hearted pet. */
const MOST = 5;
/** How far down each stamp of the pile lies, in units, and its tilt. */
const MESS = [[-3, 8], [7, -13], [-5, 12], [4, -6], [-6, -11], [7, 14], [2, -16], [-7, 7]] as const;
/** A second press this soon after the one that opened the pile is a double click, not a choice. */
const DOUBLE_CLICK_MS = 350;

/** The same mess for the same pet, wherever it lies in the pile. */
const messOf = (petId: string) =>
  MESS[[...petId].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % MESS.length]!;

/**
 * The hearted pets as postage stamps in a messy pile. Pressing it fans the newest out a little;
 * pressing one of those shows that pet again.
 * @param pets every hearted pet, first hearted first
 * @param pileRef the pile, for a hearted pet to fly to
 * @param onCallBack called with the pet whose stamp was pressed
 */
export function StampPile({
  pets,
  pileRef,
  onCallBack,
}: Readonly<{
  pets: readonly DeckCardData[];
  pileRef: Ref<HTMLDivElement>;
  onCallBack: (pet: DeckCardData) => void;
}>) {
  const [fanned, setFanned] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  const fannedAt = useRef(0);
  const open = fanned && pets.length > 0;
  const newest = pets.slice(-MOST);
  useDismiss(open, {
    on: ["escape", "outside"],
    inside: [group],
    onDismiss: () => setFanned(false),
  });

  const press = (pet: DeckCardData) => {
    const now = performance.now();
    if (!open) {
      fannedAt.current = now;
      setFanned(true);
    } else if (now - fannedAt.current > DOUBLE_CLICK_MS) {
      onCallBack(pet);
    }
  };

  return (
    <div
      ref={group}
      className={styles.loved}
      data-open={open || undefined}
      data-clear
      role="group"
      aria-label="Pets you love"
    >
      <div ref={pileRef} className={styles.pile} data-none={pets.length === 0 || undefined}>
        {newest.map((pet, index) => {
          const last = index === newest.length - 1;
          const [drop, tilt] = messOf(pet.id);
          const from = index - (newest.length - 1) / 2;
          const place = { "--from": from, "--far": Math.abs(from), "--drop": drop, "--tilt": tilt };
          return (
            <button
              key={pet.id}
              type="button"
              className={styles.stamp}
              style={place as CSSProperties}
              tabIndex={open || last ? 0 : -1}
              aria-hidden={open || last ? undefined : true}
              aria-expanded={open ? undefined : false}
              aria-label={
                open ? `Show ${pet.name} again` : `Pets you love, ${pets.length}. Spread them out`
              }
              onClick={() => press(pet)}
            >
              <Stamp
                id={pet.id}
                photo={pet.photo ? photoVariantPath(pet.photo.pathBase, 320) : null}
                species={pet.species}
              />
              <span className={styles.name}>{pet.name}</span>
            </button>
          );
        })}
      </div>
      <p className={styles.count}>
        {pets.length > 0 ? (
          <>
            <span className={styles.heart}>
              <Sticker name="heart" sizes="2rem" />
            </span>
            {pets.length} you love
          </>
        ) : (
          "Heart a pet to collect its stamp"
        )}
      </p>
    </div>
  );
}
