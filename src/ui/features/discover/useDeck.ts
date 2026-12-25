"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import type { MatchSelection } from "@/domain/matching/criteria";
import type { DeckCardData } from "@/ui/pets/MatchDeck/deckCard.utils";
import type { CriteriaResult, Summary } from "./criteriaResult";

type Reply = Promise<CriteriaResult>;

export type DeckMoves = Readonly<{
  /** Saves answers and returns the new count. */
  update: (selection: MatchSelection) => Reply;
  /** Hides a pet and returns the refreshed deck. */
  dismiss: (petId: string, selection: MatchSelection) => Reply;
  /** Hearts a pet and returns the refreshed deck. */
  heart: (petId: string, selection: MatchSelection) => Reply;
}>;

const without = (cards: readonly DeckCardData[], petId: string) =>
  cards.filter((card) => card.id !== petId);

/**
 * The adopter's answers and the pets that fit them. Every move shows at once
 * and is saved behind it; a late reply never undoes a newer move.
 * @param initial answers to start from
 * @param summary count, place and pets for those answers
 * @param moves server actions behind each move
 * @returns the answers, the pets to show and the moves
 */
export function useDeck(
  initial: MatchSelection,
  summary: Summary,
  { update, dismiss, heart }: DeckMoves,
) {
  const [saved, setSaved] = useState(initial);
  const [shown, setShown] = useState(summary);
  const [back, setBack] = useState<DeckCardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();
  const [answers, setAnswers] = useOptimistic(saved);

  const latest = useRef(initial);
  const request = useRef(0);
  const moves = useRef(0);
  const passed = useRef(new Set<string>());
  const kept = useRef(new Map<string, DeckCardData>());

  /** Lays the moves a reply may not know about yet over it. */
  const reconcile = (result: Summary): Summary => {
    const known = new Set(result.hearted.map((card) => card.id));
    return {
      ...result,
      cards: result.cards.filter(
        ({ id }) => !passed.current.has(id) && !kept.current.has(id),
      ),
      hearted: [
        ...result.hearted.filter(({ id }) => !passed.current.has(id)),
        ...[...kept.current.values()].filter(({ id }) => !known.has(id)),
      ],
    };
  };

  /** Applies the reply to a pass or heart unless something newer was asked since. */
  const follow = (reply: Reply, onFail?: () => void) => {
    const asked = request.current;
    const nth = ++moves.current;
    void reply.then((result) => {
      if (!result.ok) {
        onFail?.();
        setError(result.message);
      } else if (asked === request.current && nth === moves.current) {
        setError(null);
        setShown(reconcile(result));
      }
    });
  };

  const change = (patch: Partial<MatchSelection>) => {
    const next = { ...latest.current, ...patch };
    latest.current = next;
    const mine = ++request.current;
    setBack(null);
    startTransition(async () => {
      setAnswers(next);
      const result = await update(next);
      if (mine !== request.current) return;
      if (result.ok) {
        setSaved(next);
        setError(null);
        setShown(reconcile(result));
      } else {
        setError(result.message);
      }
    });
  };

  const pass = (petId: string) => {
    passed.current.add(petId);
    kept.current.delete(petId);
    setBack((card) => (card?.id === petId ? null : card));
    setShown((current) => {
      const fits = current.cards.some((card) => card.id === petId);
      return {
        ...current,
        count: fits ? Math.max(0, current.count - 1) : current.count,
        hidden: fits ? current.hidden + 1 : current.hidden,
        cards: without(current.cards, petId),
        hearted: without(current.hearted, petId),
      };
    });
    follow(dismiss(petId, latest.current));
  };

  const keep = (pet: DeckCardData) => {
    kept.current.set(pet.id, pet);
    setBack((card) => (card?.id === pet.id ? null : card));
    setShown((current) => ({
      ...current,
      count: current.cards.some((card) => card.id === pet.id)
        ? Math.max(0, current.count - 1)
        : current.count,
      cards: without(current.cards, pet.id),
      hearted: [...without(current.hearted, pet.id), pet],
    }));
    follow(heart(pet.id, latest.current), () => {
      kept.current.delete(pet.id);
      setBack(pet);
      setShown((current) => ({
        ...current,
        hearted: without(current.hearted, pet.id),
      }));
    });
  };

  return {
    answers,
    saved,
    error,
    busy,
    /** What to show, with a hearted pet that was called back in front and off the pile. */
    shown: back
      ? {
          ...shown,
          cards: [back, ...without(shown.cards, back.id)],
          hearted: without(shown.hearted, back.id),
        }
      : shown,
    change,
    pass,
    keep,
    /** Shows a hearted pet again; it stays hearted unless passed on. */
    callBack: setBack as (pet: DeckCardData) => void,
  };
}
