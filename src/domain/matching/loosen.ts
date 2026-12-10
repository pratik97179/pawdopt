import {
  DEFAULT_RADIUS_KM,
  RADIUS_STEPS_KM,
  type MatchSelection,
} from "./criteria";

export type Loosening = Readonly<{ label: string; selection: MatchSelection }>;

/**
 * Lists every way to relax one answer of the selection.
 * @param selection the adopter's current answers, area and radius
 * @returns one candidate per answer that can be relaxed, each changing a single field
 */
export function relaxations(selection: MatchSelection): readonly Loosening[] {
  const list: Loosening[] = [];
  if (selection.away === "most_of_day") {
    list.push({
      label: "Try a few hours",
      selection: { ...selection, away: "few_hours" },
    });
  }
  const radius = selection.radiusKm ?? DEFAULT_RADIUS_KM;
  const wider = RADIUS_STEPS_KM.find((km) => km > radius);
  if (selection.place && wider) {
    list.push({
      label: `Widen to ${wider} km`,
      selection: { ...selection, radiusKm: wider },
    });
  }
  if (selection.household !== "adults") {
    list.push({
      label: "Try just adults",
      selection: { ...selection, household: "adults" },
    });
  }
  if (selection.home === "flat") {
    list.push({
      label: "Try a house with a garden",
      selection: { ...selection, home: "house" },
    });
  }
  return list;
}

/**
 * Picks the single relaxation that yields the most matches.
 * @param selection the adopter's current answers, area and radius
 * @param countMatches how many pets fit a selection
 * @returns the best relaxation, or null when none yields a match; ties keep the first
 */
export async function loosest(
  selection: MatchSelection,
  countMatches: (candidate: MatchSelection) => Promise<number>,
): Promise<Loosening | null> {
  let best: { loosening: Loosening; count: number } | null = null;
  for (const loosening of relaxations(selection)) {
    const count = await countMatches(loosening.selection);
    if (count > (best?.count ?? 0)) best = { loosening, count };
  }
  return best?.loosening ?? null;
}
