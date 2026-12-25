"use client";

import { useCallback, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { setLead, type LeadSpot } from "@/ui/pets/LeadPhoto/lead";
import type { PetCardData } from "@/ui/pets/petCard";
import { Pin, type PinTone } from "@/ui/system/primitives/Pin/Pin";
import { CardBack } from "./CardBack";
import { CardEdge } from "./CardEdge";
import type { Anchor } from "./flipPlace";
import { useFlip } from "./useFlip";
import styles from "./FlipCard.module.css";

type CardPin = Readonly<{ tone?: PinTone; size?: "small" | "large"; shift?: number }>;

type FlipCardProps = Readonly<{
  pet: PetCardData;
  spot: LeadSpot;
  face: (loose: boolean) => ReactNode;
  tilt: number;
  pin: CardPin;
  anchor?: Anchor;
  still?: boolean;
  onTurn?: (turned: boolean) => void;
}>;

/**
 * A pet's photo card that turns over when clicked, showing its thickness on the way, with the
 * pet's details and a link to its page on the back.
 * @param pet what the back says
 * @param spot which part of the page the card is in, so its photo can lead into the pet's page
 * @param face draws the front as a Print: hanging on the board, or loose, without tilt and pin
 * @param tilt degrees the card hangs at
 * @param pin the pin holding the card, pulled out while it turns
 * @param anchor side that stays put when the back needs more room
 * @param still a card that cannot be turned, such as one lying under another
 * @param onTurn told when the card leaves its spot and when it is back; must be stable
 */
export function FlipCard({
  pet,
  spot,
  face,
  tilt,
  pin,
  anchor = "middle",
  still = false,
  onTurn,
}: FlipCardProps) {
  const [turned, setTurned] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const turn = useCallback(
    (next: boolean) => {
      setTurned(next);
      onTurn?.(next);
    },
    [onTurn],
  );
  const onClosed = useCallback(
    (focused: boolean) => {
      flushSync(() => turn(false));
      if (focused) button.current?.focus({ preventScroll: true });
    },
    [turn],
  );

  return (
    <div ref={host} className={styles.host} data-turned={turned || undefined}>
      {face(false)}
      {!still && (
        <button
          ref={button}
          type="button"
          className={styles.button}
          style={{ rotate: `${tilt}deg` } as CSSProperties}
          aria-haspopup="dialog"
          aria-expanded={turned}
          aria-label={`More about ${pet.name}, ${pet.about}, ${pet.distanceShort} away, waiting ${pet.waitingDays} days`}
          onClick={() => turn(true)}
        />
      )}
      {turned &&
        createPortal(
          <Flyer
            host={host}
            label={pet.name}
            tilt={tilt}
            pin={pin}
            anchor={anchor}
            front={face(true)}
            back={<CardBack pet={pet} onProfile={() => setLead(pet.id, spot, host.current)} />}
            onClosed={onClosed}
          />,
          document.body,
        )}
    </div>
  );
}

/** The card off the board: laid over the page, so nothing round its spot clips it as it turns. */
function Flyer({
  host,
  label,
  tilt,
  pin,
  anchor,
  front,
  back,
  onClosed,
}: Readonly<{
  host: React.RefObject<HTMLElement | null>;
  label: string;
  tilt: number;
  pin: CardPin;
  anchor: Anchor;
  front: ReactNode;
  back: ReactNode;
  onClosed: (focused: boolean) => void;
}>) {
  const card = useRef<HTMLDivElement>(null);
  const closed = useCallback(
    () => onClosed(card.current?.contains(document.activeElement) ?? false),
    [onClosed],
  );
  const turnBack = useFlip({ card, host, tilt, anchor, onClosed: closed });

  return (
    <div
      ref={card}
      className={styles.flyer}
      role="dialog"
      aria-label={label}
      onClick={({ target }) => {
        if (!(target as Element).closest("a")) turnBack();
      }}
    >
      <div className={styles.lifted} data-part="lifted" />
      <div className={styles.hung} data-part="hung" />
      <div className={styles.slab} data-part="slab">
        <div className={`${styles.face} ${styles.front}`} aria-hidden="true" inert>
          {front}
          <div className={styles.shade} data-part="front-shade" />
        </div>
        <div className={`${styles.face} ${styles.rear}`}>
          <div className={styles.back} data-part="back">
            {back}
          </div>
          <div className={styles.shade} data-part="back-shade" />
        </div>
        <CardEdge />
      </div>
      <div className={styles.pin} data-part="pin">
        <Pin {...pin} />
      </div>
    </div>
  );
}
