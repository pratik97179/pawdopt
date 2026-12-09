"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import type { CriteriaAnswers } from "@/domain/matching/criteria";
import { MatchCount } from "@/ui/design-system/patterns/MatchCount";
import { SentenceFilter } from "@/ui/design-system/patterns/SentenceFilter";
import type { CriteriaResult } from "./criteriaResult";

type Summary = Extract<CriteriaResult, { ok: true }>;

/**
 * Sentence filter wired to the match count: each change saves and recounts.
 * @param initial answers to start from
 * @param summary count and area for those answers
 * @param update server action that saves answers and returns the new count
 */
export function DiscoverFilter({
  initial,
  summary,
  update,
}: Readonly<{
  initial: CriteriaAnswers;
  summary: Summary;
  update: (answers: CriteriaAnswers) => Promise<CriteriaResult>;
}>) {
  const [answers, setAnswers] = useState(initial);
  const [shown, setShown] = useState(summary);
  const [error, setError] = useState<string | null>(null);
  const [bump, setBump] = useState(false);
  const [, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(answers);

  const latest = useRef(initial);
  const request = useRef(0);

  const change = (patch: Partial<CriteriaAnswers>) => {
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
