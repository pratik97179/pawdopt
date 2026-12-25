"use client";

import { useRef, useState } from "react";
import type { MatchSelection } from "@/domain/matching/criteria";
import { setLead } from "@/ui/pets/LeadPhoto/lead";
import { isCalm } from "@/ui/system/foundations/motion/calm";
import { Pin } from "@/ui/system/primitives/Pin/Pin";
import { DeckActions } from "./DeckActions";
import { DeckCard } from "./DeckCard";
import { DeckEmpty } from "./DeckEmpty";
import { DeckSkeleton } from "./DeckSkeleton";
import { TornCard } from "./TornCard";
import type { DeckCardData } from "./deckCard.utils";
import styles from "./MatchDeck.module.css";

export type DeckLoosen = Readonly<{ label: string; selection: MatchSelection }>;

type Torn = Readonly<{ pet: DeckCardData; open: boolean }>;

/**
 * The best-fitting pets as photo cards on one pin: the front card, with two
 * showing behind it. Clicking the front card opens its details in place.
 * "Not for me" tears it off: `onDismiss` runs and the next card is in front at
 * once, while the torn one drops away above it, so passes can follow each
 * other as fast as the adopter likes.
 * @param cards pets in rank order, without the ones already passed
 * @param count how many pets fit in total
 * @param hidden how many fitting pets are hidden by dismissals
 * @param loosen the one change that would give matches when none fit
 * @param busy marks the deck as updating while new matches load
 * @param onDismiss called with the pet id as soon as it is passed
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
  const [torn, setTorn] = useState<readonly Torn[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const front = useRef<HTMLElement>(null);
  const top = cards[0];

  if (!top && count > 0) return <DeckSkeleton />;

  const pass = () => {
    if (!top) return;
    if (!isCalm()) setTorn((list) => [...list, { pet: top, open: openId === top.id }]);
    setAnnouncement(cards[1]?.announce ?? "");
    onDismiss(top.id);
  };
  const lead = () => top && setLead(top.id, "deck", front.current);
  const browse = { label: "Browse every pet", href: "/pets" };

  return (
    <div className={styles.column}>
      <div
        className={styles.deck}
        data-deck
        role={top && "group"}
        aria-roledescription={top && "carousel"}
        aria-label={top && "Pets that fit"}
        aria-busy={busy || undefined}
        data-busy={busy || undefined}
      >
        {cards.map((pet, index) => (
          <DeckCard
            key={pet.id}
            pet={pet}
            position={index < 3 ? (index as 0 | 1 | 2) : "hide"}
            index={index}
            total={cards.length}
            innerRef={index === 0 ? front : undefined}
            open={index === 0 && pet.id === openId}
            onToggle={
              index === 0
                ? () => setOpenId(openId === pet.id ? null : pet.id)
                : undefined
            }
            onProfile={lead}
          />
        ))}
        {top ? null : hidden > 0 ? (
          <DeckEmpty
            sticker="calm"
            title="You've seen everyone who fits"
            message={`You passed on ${hidden} ${hidden === 1 ? "pet" : "pets"}. New pets join every week.`}
            action={browse}
          />
        ) : (
          <DeckEmpty
            sticker="curious"
            title="No pets fit all of that yet"
            message="Try 'a few hours' or a wider area."
            action={
              loosen
                ? { label: loosen.label, onClick: () => onLoosen(loosen.selection) }
                : browse
            }
          />
        )}
        {torn.map(({ pet, open }) => (
          <TornCard
            key={pet.id}
            pet={pet}
            open={open}
            onGone={() => setTorn((list) => list.filter((left) => left.pet.id !== pet.id))}
          />
        ))}
        <Pin size="large" />
      </div>
      {top && (
        <>
          <p className={styles.hint} aria-hidden="true">
            <span className={styles.mouse}>Click</span>
            <span className={styles.touch}>Tap</span> the card to see more about
            them
          </p>
          <DeckActions
            onPass={pass}
            meet={{ name: top.name, href: `/pets/${top.id}` }}
            onMeet={lead}
          />
        </>
      )}
      <p className={styles.visuallyHidden} role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
