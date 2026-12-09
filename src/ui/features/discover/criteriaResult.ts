import type { MatchSelection } from "@/domain/matching/criteria";
import type { DeckCardData } from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";

export type LoosenSuggestion = Readonly<{
  label: string;
  selection: MatchSelection;
}>;

export type CriteriaResult =
  | {
      ok: true;
      count: number;
      locality: string;
      localityId: string;
      radiusKm: number;
      hidden: number;
      loosen: LoosenSuggestion | null;
      cards: readonly DeckCardData[];
    }
  | { ok: false; message: string };

export type Summary = Extract<CriteriaResult, { ok: true }>;
