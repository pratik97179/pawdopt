"use client";

import { FacetChoice } from "@/ui/system/compositions/FacetChoice/FacetChoice";
import { DoodleWord, press } from "@/ui/system/primitives/DoodleWord/DoodleWord";
import { DistanceDial } from "./DistanceDial";
import { FACETS, type FilterPreviews } from "./filterFacets";
import styles from "./StripFilters.module.css";
import { petCount, useFacets } from "./useFacets";
import { useFilterParams } from "./useFilterParams";

/**
 * Every filter but species, each a doodle and word that opens its own choices;
 * distance opens a slider and Reserved switches on and off. Wide screens only.
 * @param previews pet count per filter choice
 * @param total pets the current filters show
 */
export function StripFilters({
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
    <>
      {FACETS.map((facet) => {
        const shared = {
          label: facet.label,
          question: facet.question,
          clearLabel: facet.clear,
          sticker: facet.sticker,
          tint: facet.tint,
          choices: options(facet),
          status,
        };
        return (
          <div key={facet.label} className={styles.wide}>
            {facet.multi ? (
              <FacetChoice
                {...shared}
                multiple
                summarize={(picked) =>
                  picked.length === 1
                    ? `${facet.label} ${picked[0]!.label.toLowerCase()}`
                    : `${facet.label} ${picked.length}`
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
      <div className={styles.wide}>
        <FacetChoice
          label="Distance"
          sticker="tape-case"
          tint="sand"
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
      </div>
      <div className={styles.wide}>
        <button
          type="button"
          className={press}
          aria-pressed={query.reserved === true}
          aria-label="Include reserved"
          onClick={() => setFilter("reserved", query.reserved ? undefined : "1")}
        >
          <DoodleWord
            sticker="applications"
            tint="lilac"
            chosen={query.reserved === true}
          >
            Reserved
          </DoodleWord>
        </button>
      </div>
    </>
  );
}
