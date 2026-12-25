import type { MatchSelection, Place } from "@/domain/matching/criteria";
import type { DeckCardData } from "@/ui/pets/MatchDeck/deckCard.utils";

export type LoosenSuggestion = Readonly<{
  label: string;
  selection: MatchSelection;
}>;

export type CriteriaResult =
  | {
      ok: true;
      count: number;
      /** The chosen place, or null when the whole city is searched. */
      place: Place | null;
      radiusKm: number;
      hidden: number;
      loosen: LoosenSuggestion | null;
      cards: readonly DeckCardData[];
      /** Pets the viewer hearted, first hearted first. */
      hearted: readonly DeckCardData[];
    }
  | { ok: false; message: string };

export type Summary = Extract<CriteriaResult, { ok: true }>;
