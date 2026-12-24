"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { MatchSelection } from "@/domain/matching/criteria";
import { setLead } from "@/ui/pets/LeadPhoto/lead";
import { DeckEmpty } from "./DeckEmpty";
import { DeckActions } from "./DeckActions";
import { DeckCard } from "./DeckCard";
import { DeckSkeleton } from "./DeckSkeleton";
import type { DeckCardData } from "./deckCard.utils";
import { useDeckGesture } from "./useDeckGesture";
import styles from "./MatchDeck.module.css";

export type DeckLoosen = Readonly<{ label: string; selection: MatchSelection }>;

const PHOTO_DONE = "/seed/1583511655857-d19b40a7a54e-800.webp";
const PHOTO_NO_FIT = "/seed/1596854407944-bf87f6fdd49e-800.webp";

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
 * Hovering or focusing the deck opens the top print to show the pet's details. Touch
 * screens have no hover, so there a tap raises them in a drawer over the photo.
 * "Not for me" works by button, ArrowLeft while focus is in the deck, or a
 * left swipe. A pass counts at once: `onDismiss` runs and the next print is
 * on top straight away, while the passed one animates out above it. Passes
 * can follow each other as fast as the adopter likes.
 * @param cards pets in rank order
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
  const [gone, setGone] = useState<readonly DeckCardData[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const topRef = useRef<HTMLElement>(null);
  const staying = cards.filter((card) => !gone.some((left) => left.id === card.id));
  const top = staying[0];

  const pass = () => {
    if (!top) return;
    setGone((list) => [...list, top]);
    setAnnouncement(staying[1]?.announce ?? "");
    onDismiss(top.id);
  };

  const forget = (id: string) => setGone((list) => list.filter((left) => left.id !== id));

  const gesture = useDeckGesture(topRef, pass);

  if (staying.length === 0) {
    if (count > 0) return <DeckSkeleton />;
    if (hidden > 0)
      return (
        <DeckEmpty
          photo={PHOTO_DONE}
          title="You've seen everyone who fits"
          message={`You passed on ${hidden} ${hidden === 1 ? "pet" : "pets"}. New pets join every week.`}
          action={{ label: "Browse every pet", href: "/pets" }}
        />
      );
    return (
      <DeckEmpty
        photo={PHOTO_NO_FIT}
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
        {[...gone, ...staying].map((pet) => {
          const leaving = gone.includes(pet);
          const index = leaving ? 0 : staying.indexOf(pet);
          const isTop = !leaving && index === 0;
          return (
            <DeckCard
              key={pet.id}
              pet={pet}
              position={leaving ? 0 : index < 3 ? (index as 0 | 1 | 2) : "hide"}
              index={index}
              total={staying.length}
              leaving={leaving}
              onLeft={leaving ? () => forget(pet.id) : undefined}
              innerRef={isTop ? topRef : undefined}
              gesture={isTop ? gesture : undefined}
              open={pet.id === openId}
              onToggle={
                isTop
                  ? () => setOpenId(openId === pet.id ? null : pet.id)
                  : undefined
              }
            />
          );
        })}
      </div>
      <p className={styles.hint} aria-hidden="true">
        <span className={styles.mouse}>Hover</span>
        <span className={styles.touch}>Tap</span> the photo to see more about
        them
      </p>
      <DeckActions
        onPass={pass}
        meet={{ name: top.name, href: `/pets/${top.id}` }}
        onMeet={() => setLead(top.id, "deck", topRef.current)}
      />
      <p className={styles.visuallyHidden} role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
