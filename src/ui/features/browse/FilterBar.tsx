"use client";

import { FacetChoice } from "@/ui/system/compositions/FacetChoice/FacetChoice";
import { Segments } from "@/ui/system/compositions/Segments/Segments";
import { Flow } from "@/ui/system/foundations/motion/Flow";
import { Action } from "@/ui/system/primitives/Action/Action";
import { FACETS, type FilterPreviews } from "./filterFacets";
import { DistanceDial } from "./DistanceDial";
import { FilterSheet } from "./FilterSheet";
import { ANY, SPECIES } from "./filterOptions";
import styles from "./FilterBar.module.css";
import { petCount, useFacets } from "./useFacets";
import { useFilterParams } from "./useFilterParams";

/**
 * One filter row, all stickers: species on the left; on the right, one per
 * filter, distance as a slider facet and the reserved toggle. Below bp-medium
 * a single button takes their place and opens them in a sheet.
 * @param previews pet count per filter choice
 * @param total pets the current filters show
 */
export function FilterBar({
  previews,
  total,
}: Readonly<{ previews: FilterPreviews; total: number }>) {
  const { query, setFilter } = useFilterParams();
  const { options, on, apply } = useFacets(previews);

  const status = (
    <>
      Showing <b>{petCount(total)}</b>
    </>
  );

  return (
    <div className={styles.bar} role="group" aria-label="Filters">
      <Segments
        label="Species"
        choices={SPECIES}
        value={query.species ?? ANY}
        onValueChange={(v) => setFilter("species", v === ANY ? undefined : v)}
      />
      <FilterSheet previews={previews} total={total} />
      <Flow>
        <div className={styles.facets}>
          {FACETS.map((facet) =>
            facet.multi ? (
              <FacetChoice
                key={facet.label}
                multiple
                label={facet.label}
                question={facet.question}
                clearLabel={facet.clear}
                sticker={facet.sticker}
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
                sticker={facet.sticker}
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
            sticker="place"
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
