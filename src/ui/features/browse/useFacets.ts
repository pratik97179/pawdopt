"use client";

import type { StickerChoice } from "@/ui/system/compositions/burst/StickerOptions";
import { choiceId, type Facet, type FilterPreviews } from "./filterFacets";
import { useFilterParams } from "./useFilterParams";

/** A pet count in words, such as "1 pet" or "12 pets". */
export const petCount = (n: number) => `${n} ${n === 1 ? "pet" : "pets"}`;

/**
 * Reads and sets the filters facet by facet, each choice known by its id.
 * @param previews pet count per filter choice
 * @returns `options` for a facet's cards, the ids `on` in it, and `apply` to
 *   set exactly the given ids
 */
export function useFacets(previews: FilterPreviews) {
  const { query, setFilter, setFilters } = useFilterParams();

  const on = (facet: Facet) =>
    facet.choices
      .filter((c) =>
        c.value === "1"
          ? query[c.param] === true
          : String(query[c.param]) === c.value,
      )
      .map(choiceId);

  const options = (facet: Facet): StickerChoice<string>[] =>
    facet.choices.map((c) => ({
      value: choiceId(c),
      label: c.label,
      hint: petCount(previews[choiceId(c)] ?? 0),
      sticker: c.sticker,
    }));

  /** Sets every choice of the facet on or off to match the chosen ids. */
  const apply = (facet: Facet, ids: readonly string[]) => {
    const chosen = facet.choices.find((c) => ids.includes(choiceId(c)));
    if (!facet.multi) {
      setFilter(facet.choices[0]!.param, chosen?.value);
      return;
    }
    setFilters(
      Object.fromEntries(
        facet.choices.map((c) => [
          c.param,
          ids.includes(choiceId(c)) ? c.value : undefined,
        ]),
      ),
    );
  };

  return { options, on, apply };
}
