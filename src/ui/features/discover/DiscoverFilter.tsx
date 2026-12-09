"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import type { Locality } from "@/application/ports/LocalityRepository";
import type { MatchSelection } from "@/domain/matching/criteria";
import { MatchCount } from "@/ui/design-system/patterns/MatchCount";
import { SentenceFilter } from "@/ui/design-system/patterns/SentenceFilter";
import { AreaPicker } from "./AreaPicker";
import type { CriteriaResult } from "./criteriaResult";

type Summary = Extract<CriteriaResult, { ok: true }>;

/**
 * Sentence filter wired to the match count: each change saves and recounts.
 * @param initial answers to start from
 * @param summary count and area for those answers
 * @param localities every locality, sorted by name
 * @param update server action that saves answers and returns the new count
 */
export function DiscoverFilter({
  initial,
  summary,
  localities,
  update,
}: Readonly<{
  initial: MatchSelection;
  summary: Summary;
  localities: readonly Locality[];
  update: (selection: MatchSelection) => Promise<CriteriaResult>;
}>) {
  const [answers, setAnswers] = useState<MatchSelection>({
    ...initial,
    localityId: summary.localityId,
    radiusKm: summary.radiusKm,
  });
  const [shown, setShown] = useState(summary);
  const [error, setError] = useState<string | null>(null);
  const [bump, setBump] = useState(false);
  const [, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(answers);

  const latest = useRef(answers);
  const request = useRef(0);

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
        setShown(result);
      } else {
        setError(result.message);
      }
    });
  };

  return (
    <>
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
    </>
  );
}
