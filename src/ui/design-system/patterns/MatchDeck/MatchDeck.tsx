"use client";

import { useEffect, useRef, useState } from "react";
import type { MatchSelection } from "@/domain/matching/criteria";
import { EmptyState } from "../EmptyState";
import { DeckActions } from "./DeckActions";
import { DeckCard } from "./DeckCard";
import { DeckSkeleton } from "./DeckSkeleton";
import type { DeckCardData } from "./deckCard.utils";
import { useDeckGesture } from "./useDeckGesture";
import styles from "./MatchDeck.module.css";

export const LEAVE_MS = 250;

export type DeckLoosen = Readonly<{ label: string; selection: MatchSelection }>;

/**
 * Stack of the best-fitting pets: the top card in front, two offset behind.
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
    return (
      <div className={styles.column}>
        {hidden > 0 ? (
          <EmptyState
            message="You've seen everyone who fits."
            action={{ label: "Browse every pet", href: "/pets" }}
          />
        ) : (
          <EmptyState
            message="No pets fit all of that yet. Try 'a few hours' or a wider area."
            action={
              loosen
                ? {
                    label: loosen.label,
                    onClick: () => onLoosen(loosen.selection),
                  }
                : undefined
            }
          />
        )}
      </div>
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
        role="group"
        aria-roledescription="carousel"
        aria-label="Pets that fit"
        aria-busy={busy || undefined}
        data-busy={busy || undefined}
        tabIndex={0}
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
          />
        ))}
      </div>
      <DeckActions onPass={pass} disabled={leavingId !== null} />
      <p className={styles.visuallyHidden} role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
