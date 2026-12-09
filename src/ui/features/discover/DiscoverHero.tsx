"use client";

import {
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import type { Locality } from "@/application/ports/LocalityRepository";
import type { MatchSelection } from "@/domain/matching/criteria";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { MatchDeck } from "@/ui/design-system/patterns/MatchDeck/MatchDeck";
import { MatchCount } from "@/ui/design-system/patterns/MatchCount";
import { SentenceFilter } from "@/ui/design-system/patterns/SentenceFilter";
import { AlsoGoodFit } from "./AlsoGoodFit";
import { AreaPicker } from "./AreaPicker";
import { nextMatches } from "./nextMatches";
import { browseHref } from "./browseHref";
import type { CriteriaResult, Summary } from "./criteriaResult";

/**
 * Discover hero: sentence filter, match count and the deck, side by side from bp-medium,
 * then the next matches below.
 * @param greeting heading shown above the sentence
 * @param initial answers to start from
 * @param summary count and area for those answers
 * @param localities every locality, sorted by name
 * @param update server action that saves answers and returns the new count
 * @param dismiss server action that hides a pet and returns the refreshed deck
 */
export function DiscoverHero({
  greeting,
  initial,
  summary,
  localities,
  update,
  dismiss,
}: Readonly<{
  greeting: ReactNode;
  initial: MatchSelection;
  summary: Summary;
  localities: readonly Locality[];
  update: (selection: MatchSelection) => Promise<CriteriaResult>;
  dismiss: (
    petId: string,
    selection: MatchSelection,
  ) => Promise<CriteriaResult>;
}>) {
  const [answers, setAnswers] = useState<MatchSelection>({
    ...initial,
    localityId: summary.localityId,
    radiusKm: summary.radiusKm,
  });
  const [shown, setShown] = useState(summary);
  const [error, setError] = useState<string | null>(null);
  const [bump, setBump] = useState(false);
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(answers);

  const latest = useRef(answers);
  const request = useRef(0);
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
    void dismiss(petId, latest.current).then((result) => {
      if (mine !== request.current) return;
      if (result.ok) setShown(withoutDismissed(result));
      else setError(result.message);
    });
  };

  return (
    <>
      <PageGrid layout="5/7" as="section">
        <div>
          {greeting}
          <SentenceFilter value={optimistic} onChange={change} />
          <AreaPicker
            localities={localities}
            localityId={optimistic.localityId ?? shown.localityId}
            radiusKm={optimistic.radiusKm ?? shown.radiusKm}
            onChange={change}
          />
          <MatchCount
            count={shown.count}
            locality={shown.locality}
            radiusKm={shown.radiusKm}
            bump={bump}
          />
          {error ? (
            <p className="type-body" role="alert">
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
          onDismiss={pass}
          onLoosen={change}
        />
      </PageGrid>
      <PageGrid as="div">
        <AlsoGoodFit
          pets={nextMatches(shown.cards)}
          browseHref={browseHref(answers)}
        />
      </PageGrid>
    </>
  );
}
