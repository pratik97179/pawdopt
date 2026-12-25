import type { StickerName } from "@/ui/system/primitives/Sticker/names";
import type { Mat } from "@/ui/system/foundations/tokens/tokens";
import { AGES, SEXES, SIZES, TRAITS } from "./filterOptions";
import type { FilterKey } from "./useFilterParams";

/** One choice in a facet: the URL param it sets and the value it sets it to. */
export type FacetChoice = Readonly<{
  label: string;
  param: FilterKey;
  value: string;
  sticker: StickerName;
}>;

export type Facet = Readonly<{
  label: string;
  question: string;
  clear: string;
  sticker: StickerName;
  tint: Mat;
  multi: boolean;
  choices: readonly FacetChoice[];
}>;

/** Pet count per choice, keyed by {@link choiceId}. */
export type FilterPreviews = Readonly<Record<string, number>>;

const STICKERS: Readonly<Record<string, StickerName>> = {
  baby: "baby",
  young: "young",
  adult: "adult",
  senior: "senior",
  small: "small",
  medium: "medium",
  large: "large",
  female: "girl",
  male: "boy",
};

const TRAIT_STICKERS = { kids: "kids", cats: "cat", dogs: "dog", flat: "flat" } as const;

const single = (
  param: FilterKey,
  options: readonly Readonly<{ value: string; label: string }>[],
) =>
  options.map((o) => ({
    label: o.label,
    param,
    value: o.value,
    sticker: STICKERS[o.value]!,
  }));

/** The paper strip's filters, in order; species has its own row and distance a slider. */
export const FACETS: readonly Facet[] = [
  { label: "Age", question: "Which life stage?", clear: "Any age", sticker: "young", tint: "sage", multi: false, choices: single("age", AGES) },
  { label: "Size", question: "How big?", clear: "Any size", sticker: "large", tint: "sky", multi: false, choices: single("size", SIZES) },
  { label: "Sex", question: "Girl or boy?", clear: "Any sex", sticker: "girl", tint: "rose", multi: false, choices: single("sex", SEXES) },
  {
    label: "Good with",
    question: "Good with…",
    clear: "Clear",
    sticker: "kids",
    tint: "butter",
    multi: true,
    choices: TRAITS.map(({ key, label }) => ({ label, param: key, value: "1", sticker: TRAIT_STICKERS[key] })),
  },
];

/** Stable key for a choice, as used in {@link FilterPreviews}. */
export const choiceId = (choice: FacetChoice) => `${choice.param}:${choice.value}`;

/** Every choice across the facets, in order. */
export const ALL_CHOICES: readonly FacetChoice[] = FACETS.flatMap((f) => f.choices);

/**
 * Keys each count by the choice it belongs to.
 * @param totals one pet count per choice, in {@link ALL_CHOICES} order
 * @returns count per choice id
 */
export const toFilterPreviews = (totals: readonly number[]): FilterPreviews =>
  Object.fromEntries(ALL_CHOICES.map((c, i) => [choiceId(c), totals[i] ?? 0]));
