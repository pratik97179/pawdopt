"use client";

import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { FacetChoice } from "@/ui/system/compositions/FacetChoice/FacetChoice";
import { Segments } from "@/ui/system/compositions/Segments/Segments";
import { Flow } from "@/ui/system/foundations/motion/Flow";
import { Action } from "@/ui/system/primitives/Action/Action";
import {
  choiceId,
  FACETS,
  type Facet,
  type FilterPreviews,
} from "./filterFacets";
import { DistanceDial } from "./DistanceDial";
import { ANY, SPECIES } from "./filterOptions";
import styles from "./FilterBar.module.css";
import { useFilterParams } from "./useFilterParams";

const pets = (n: number) => `${n} ${n === 1 ? "pet" : "pets"}`;

/**
 * One filter row: species as segments on the left; on the right, a photo
 * facet per filter, distance as a slider facet and the reserved toggle.
 * Hidden below bp-medium, where the sheet holds every filter.
 * @param previews pet count and photo per filter choice
 * @param total pets the current filters show
 */
export function FilterBar({
  previews,
  total,
}: Readonly<{ previews: FilterPreviews; total: number }>) {
  const { query, setFilter, setFilters } = useFilterParams();
  const on = (facet: Facet) =>
    facet.choices
      .filter((c) =>
        c.value === "1"
          ? query[c.param] === true
          : String(query[c.param]) === c.value,
      )
      .map(choiceId);

  const options = (facet: Facet) =>
    facet.choices.map((c) => {
      const preview = previews[choiceId(c)];
      return {
        value: choiceId(c),
        label: c.label,
        hint: pets(preview?.total ?? 0),
        photo: preview?.photo
          ? photoVariantPath(preview.photo.pathBase, 320)
          : undefined,
      };
    });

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

  const status = (
    <>
      Showing <b>{pets(total)}</b>
    </>
  );

  return (
    <div className={styles.bar} role="group" aria-label="Filters">
      <Segments
        label="Species"
        size="compact"
        choices={SPECIES}
        value={query.species ?? ANY}
        onValueChange={(v) => setFilter("species", v === ANY ? undefined : v)}
      />
      <Flow>
        <div className={styles.pills}>
          {FACETS.map((facet) =>
            facet.multi ? (
              <FacetChoice
                key={facet.label}
                multiple
                label={facet.label}
                question={facet.question}
                clearLabel={facet.clear}
                choices={options(facet)}
                summarize={(picked) =>
                  picked.length === 1
                    ? `${facet.label} ${picked[0]!.label.toLowerCase()}`
                    : `${facet.label} ${picked.length}`
                }
                status={status}
                value={on(facet)}
                onValueChange={(ids) => apply(facet, ids)}
              />
            ) : (
              <FacetChoice
                key={facet.label}
                label={facet.label}
                question={facet.question}
                clearLabel={facet.clear}
                choices={options(facet)}
                status={status}
                value={on(facet)[0] ?? null}
                onValueChange={(id: string | null) =>
                  apply(facet, id === null ? [] : [id])
                }
              />
            ),
          )}
          <FacetChoice
            label="Distance"
            question="How far?"
            clearLabel="Any distance"
            summary={query.radius === undefined ? null : `${query.radius} km`}
            status={status}
            onClear={() => setFilter("radius", undefined)}
          >
            <DistanceDial
              value={query.radius}
              onCommit={(km) => setFilter("radius", String(km))}
            />
          </FacetChoice>
          <Action
            emphasis="secondary"
            size="small"
            aria-pressed={query.reserved === true}
            onClick={() =>
              setFilter("reserved", query.reserved ? undefined : "1")
            }
          >
            Include reserved
          </Action>
        </div>
      </Flow>
    </div>
  );
}
