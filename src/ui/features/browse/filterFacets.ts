import type { OptionPreview } from "@/application/use-cases/discovery/PreviewBrowseOptions";
import { AGES, ANY, SEXES, SIZES, TRAITS } from "./filterOptions";
import type { FilterKey } from "./useFilterParams";

/** One choice in a facet: the URL param it sets and the value it sets it to. */
export type FacetChoice = Readonly<{
  label: string;
  param: FilterKey;
  value: string;
}>;

export type Facet = Readonly<{
  label: string;
  question: string;
  clear: string;
  multi: boolean;
  choices: readonly FacetChoice[];
}>;

export type ChoicePreview = Readonly<{
  total: number;
  photo: OptionPreview["photos"][number] | null;
}>;

/** Pet count and photo per choice, keyed by {@link choiceId}. */
export type FilterPreviews = Readonly<Record<string, ChoicePreview>>;

const single = (
  param: FilterKey,
  options: readonly Readonly<{ value: string; label: string }>[],
) =>
  options
    .filter((o) => o.value !== ANY)
    .map((o) => ({ label: o.label, param, value: o.value }));

/** The filter row's photo pills, in order; species stays a segment and distance a slider. */
export const FACETS: readonly Facet[] = [
  { label: "Age", question: "Which life stage?", clear: "Any age", multi: false, choices: single("age", AGES) },
  { label: "Size", question: "How big?", clear: "Any size", multi: false, choices: single("size", SIZES) },
  { label: "Sex", question: "Girl or boy?", clear: "Any sex", multi: false, choices: single("sex", SEXES) },
  {
    label: "Good with",
    question: "Good with…",
    clear: "Clear",
    multi: true,
    choices: TRAITS.map(({ key, label }) => ({ label, param: key, value: "1" })),
  },
];

/** Stable key for a choice, as used in {@link FilterPreviews}. */
export const choiceId = (choice: FacetChoice) => `${choice.param}:${choice.value}`;

/** Every choice across the facets, in order. */
export const ALL_CHOICES: readonly FacetChoice[] = FACETS.flatMap((f) => f.choices);

/**
 * Picks one photo per choice, preferring a pet no earlier choice in the same
 * facet already shows, so each option reads as a different animal.
 * @param previews one preview per choice, in {@link ALL_CHOICES} order
 * @returns count and photo per choice id
 */
export function toFilterPreviews(previews: readonly OptionPreview[]): FilterPreviews {
  const out: Record<string, ChoicePreview> = {};
  let at = 0;
  for (const facet of FACETS) {
    const used = new Set<string>();
    for (const choice of facet.choices) {
      const { total, photos } = previews[at++] ?? { total: 0, photos: [] };
      const photo = photos.find((p) => !used.has(p.pathBase)) ?? photos[0] ?? null;
      if (photo) used.add(photo.pathBase);
      out[choiceId(choice)] = { total, photo };
    }
  }
  return out;
}
