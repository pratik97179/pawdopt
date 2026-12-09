import type { DeckCardData } from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";

export type CriteriaResult =
  | {
      ok: true;
      count: number;
      locality: string;
      localityId: string;
      radiusKm: number;
      cards: readonly DeckCardData[];
    }
  | { ok: false; message: string };

export type Summary = Extract<CriteriaResult, { ok: true }>;
