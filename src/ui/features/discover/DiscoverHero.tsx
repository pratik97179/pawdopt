"use client";

import {
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import {
  DEFAULT_RADIUS_KM,
  type MatchSelection,
} from "@/domain/matching/criteria";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { MatchDeck } from "@/ui/pets/MatchDeck/MatchDeck";
import { MatchCount } from "@/ui/pets/MatchCount/MatchCount";
import { browseHref } from "./browseHref";
import { HomeNote } from "./HomeNote";
import { LocationPicker } from "@/ui/features/location/LocationPicker";
import { countScope } from "@/ui/features/location/rangeText";
import type { CriteriaResult, Summary } from "./criteriaResult";
import styles from "./DiscoverHero.module.css";

/**
 * Discover hero, one viewport tall: the note about the adopter's home with the location stuck to
 * its edge, beside the deck. On a phone the location moves up into the header.
 * @param greeting heading shown above the sentence
 * @param initial answers to start from
 * @param summary count and place for those answers
 * @param update server action that saves answers and returns the new count
 * @param dismiss server action that hides a pet and returns the refreshed deck
 */
export function DiscoverHero({
  greeting,
  initial,
  summary,
  update,
  dismiss,
}: Readonly<{
  greeting: ReactNode;
  initial: MatchSelection;
  summary: Summary;
  update: (selection: MatchSelection) => Promise<CriteriaResult>;
  dismiss: (
    petId: string,
    selection: MatchSelection,
  ) => Promise<CriteriaResult>;
}>) {
  const [answers, setAnswers] = useState<MatchSelection>(initial);
  const [shown, setShown] = useState(summary);
  const [error, setError] = useState<string | null>(null);
  const [bump, setBump] = useState(false);
  const [changing, setChanging] = useState(false);
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(answers);

  const latest = useRef(answers);
  const request = useRef(0);
  const passes = useRef(0);
  const dismissed = useRef(new Set<string>());

  const withoutDismissed = (result: Summary): Summary => ({
    ...result,
    cards: result.cards.filter((card) => !dismissed.current.has(card.id)),
  });

  const change = (patch: Partial<MatchSelection>) => {
    const next = { ...latest.current, ...patch };
    latest.current = next;
    const mine = ++request.current;
    startTransition(async () => {
      setOptimistic(next);
      const result = await update(next);
      if (mine !== request.current) return;
      if (result.ok) {
        setAnswers(next);
        setError(null);
        setBump(result.count !== shown.count);
        setShown(withoutDismissed(result));
      } else {
        setError(result.message);
      }
    });
  };

  const pass = (petId: string) => {
    dismissed.current.add(petId);
    setShown((current) => ({
      ...current,
      count: Math.max(0, current.count - 1),
      hidden: current.hidden + 1,
      cards: current.cards.filter((card) => card.id !== petId),
    }));
    const mine = request.current;
    const nth = ++passes.current;
    void dismiss(petId, latest.current).then((result) => {
      // Passes can overlap; only the last reply knows about all of them.
      if (mine !== request.current || nth !== passes.current) return;
      if (result.ok) setShown(withoutDismissed(result));
      else setError(result.message);
    });
  };

  return (
    <PageGrid layout="5/7" as="section" fill>
      <div className={styles.intro}>
        {greeting}
        <div className={styles.place}>
          <LocationPicker
            place={optimistic.place ?? null}
            radiusKm={optimistic.radiusKm ?? DEFAULT_RADIUS_KM}
            onChange={change}
          />
        </div>
        <HomeNote
          value={optimistic}
          onValueChange={change}
          count={shown.count}
          href={browseHref(answers)}
          onOpenChange={setChanging}
          status={
            <MatchCount
              count={shown.count}
              scope={countScope(shown.place, shown.radiusKm)}
              bump={bump}
            />
          }
        />
        {error ? (
          <p className="text-body" role="alert">
            {error}
          </p>
        ) : null}
      </div>
      <MatchDeck
        cards={shown.cards}
        count={shown.count}
        hidden={shown.hidden}
        loosen={shown.loosen}
        busy={pending}
        resting={changing}
        onDismiss={pass}
        onLoosen={change}
      />
    </PageGrid>
  );
}
