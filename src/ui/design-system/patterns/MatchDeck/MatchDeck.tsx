"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { MatchSelection } from "@/domain/matching/criteria";
import { DeckEmpty } from "./DeckEmpty";
import { DeckActions } from "./DeckActions";
import { DeckCard } from "./DeckCard";
import { DeckSkeleton } from "./DeckSkeleton";
import type { DeckCardData } from "./deckCard.utils";
import { useDeckGesture } from "./useDeckGesture";
import styles from "./MatchDeck.module.css";

export const LEAVE_MS = 250;

export type DeckLoosen = Readonly<{ label: string; selection: MatchSelection }>;

/** Tilts the deck towards a mouse pointer through the --rx and --ry custom properties. */
function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  event.currentTarget.style.setProperty("--ry", `${x * 8}deg`);
  event.currentTarget.style.setProperty("--rx", `${y * -6}deg`);
}

/** Clears the tilt once the pointer leaves the deck. */
function untilt(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty("--rx");
  event.currentTarget.style.removeProperty("--ry");
}

/**
 * Stack of the best-fitting pets as photo prints: the top print in front, two fanned behind.
 * Hovering, focusing or tapping the deck opens the top print to show the pet's details.
 * "Not for me" works by button, ArrowLeft while focus is in the deck, or a
 * left swipe; the card animates out and then `onDismiss` runs.
 * @param cards pets in rank order
 * @param count how many pets fit in total
 * @param hidden how many fitting pets are hidden by dismissals
 * @param loosen the one change that would give matches when none fit
 * @param busy marks the deck as updating while new matches load
 * @param onDismiss called with the pet id once its card has left
 * @param onLoosen called when the suggested change is chosen
 */
export function MatchDeck({
  cards,
  count,
  hidden,
  loosen,
  busy = false,
  onDismiss,
  onLoosen,
}: Readonly<{
  cards: readonly DeckCardData[];
  count: number;
  hidden: number;
  loosen: DeckLoosen | null;
  busy?: boolean;
  onDismiss: (petId: string) => void;
  onLoosen: (selection: MatchSelection) => void;
}>) {
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const topRef = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const top = cards[0];

  useEffect(() => () => clearTimeout(timer.current), []);

  const pass = () => {
    if (!top || leavingId) return;
    setLeavingId(top.id);
    setAnnouncement(cards[1]?.announce ?? "");
    timer.current = setTimeout(() => {
      setLeavingId(null);
      onDismiss(top.id);
    }, LEAVE_MS);
  };

  const gesture = useDeckGesture(topRef, pass);

  if (cards.length === 0) {
    if (count > 0) return <DeckSkeleton />;
    if (hidden > 0)
      return (
        <DeckEmpty
          icon="check"
          title="You've seen everyone who fits"
          message={`You passed on ${hidden} ${hidden === 1 ? "pet" : "pets"}. New pets join every week.`}
          action={{ label: "Browse every pet", href: "/pets" }}
        />
      );
    return (
      <DeckEmpty
        icon="paw"
        title="No pets fit all of that yet"
        message="Try 'a few hours' or a wider area."
        action={
          loosen
            ? { label: loosen.label, onClick: () => onLoosen(loosen.selection) }
            : { label: "Browse every pet", href: "/pets" }
        }
      />
    );
  }

  return (
    <div
      className={styles.column}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft") return;
        event.preventDefault();
        pass();
      }}
    >
      <div
        className={styles.deck}
        data-deck
        role="group"
        aria-roledescription="carousel"
        aria-label="Pets that fit"
        aria-busy={busy || undefined}
        data-busy={busy || undefined}
        tabIndex={0}
        onPointerMove={tilt}
        onPointerLeave={untilt}
      >
        {cards.map((pet, index) => (
          <DeckCard
            key={pet.id}
            pet={pet}
            position={index < 3 ? (index as 0 | 1 | 2) : "hide"}
            index={index}
            total={cards.length}
            leaving={pet.id === leavingId}
            innerRef={index === 0 ? topRef : undefined}
            gesture={index === 0 ? gesture : undefined}
            open={pet.id === openId}
            onToggle={
              index === 0
                ? () => {
                    if (matchMedia("(hover: none)").matches)
                      setOpenId(openId === pet.id ? null : pet.id);
                  }
                : undefined
            }
          />
        ))}
      </div>
      <p className={styles.hint} aria-hidden="true">
        <span className={styles.mouse}>Hover</span>
        <span className={styles.touch}>Tap</span> the photo to see more about
        them
      </p>
      <DeckActions
        onPass={pass}
        disabled={leavingId !== null}
        meet={{ name: top.name, href: `/pets/${top.id}` }}
      />
      <p className={styles.visuallyHidden} role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
