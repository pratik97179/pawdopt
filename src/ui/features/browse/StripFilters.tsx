"use client";

import { FacetChoice } from "@/ui/system/compositions/FacetChoice/FacetChoice";
import { DistanceTape } from "./DistanceTape";
import { FACETS, type FilterPreviews } from "./filterFacets";
import { ReservedToggle } from "./ReservedToggle";
import styles from "./StripFilters.module.css";
import { petCount, useFacets } from "./useFacets";
import { useFilterParams } from "./useFilterParams";

/**
 * Every filter but species, each a doodle and word that opens its own choices;
 * distance opens a tape and Reserved switches on and off.
 * @param previews pet count per filter choice
 * @param total pets the current filters show
 * @param stacked words stand under their doodles, for the paper that unfolds on small screens;
 *   otherwise they sit in the strip, on wide screens only
 */
export function StripFilters({
  previews,
  total,
  stacked = false,
}: Readonly<{ previews: FilterPreviews; total: number; stacked?: boolean }>) {
  const { query, setFilter } = useFilterParams();
  const { options, on, apply } = useFacets(previews);

  const place = stacked ? styles.cell : styles.wide;
  const status = (
    <>
      Showing <b>{petCount(total)}</b>
    </>
  );

  return (
    <>
      {FACETS.map((facet) => {
        const shared = {
          label: facet.label,
          question: facet.question,
          clearLabel: facet.clear,
          sticker: facet.sticker,
          tint: facet.tint,
          stacked,
          choices: options(facet),
          status,
        };
        return (
          <div key={facet.label} className={place}>
            {facet.multi ? (
              <FacetChoice
                {...shared}
                multiple
                summarize={(picked) =>
                  picked.length > 1
                    ? `${facet.label} ${picked.length}`
                    : stacked
                      ? picked[0]!.label
                      : `${facet.label} ${picked[0]!.label.toLowerCase()}`
                }
                value={on(facet)}
                onValueChange={(ids) => apply(facet, ids)}
              />
            ) : (
              <FacetChoice
                {...shared}
                value={on(facet)[0] ?? null}
                onValueChange={(id: string | null) =>
                  apply(facet, id === null ? [] : [id])
                }
              />
            )}
          </div>
        );
      })}
      <div className={place}>
        <FacetChoice
          label="Distance"
          sticker="tape-case"
          tint="sand"
          stacked={stacked}
          question="How far?"
          clearLabel="Any distance"
          summary={query.radius === undefined ? null : `${query.radius} km`}
          status={status}
          onClear={() => setFilter("radius", undefined)}
        >
          <DistanceTape
            value={query.radius}
            onCommit={(km) => setFilter("radius", String(km))}
          />
        </FacetChoice>
      </div>
      <div className={place}>
        <ReservedToggle stacked={stacked} />
      </div>
    </>
  );
}
