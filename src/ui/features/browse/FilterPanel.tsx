"use client";

import { useRef } from "react";
import { StickerOptions } from "@/ui/system/compositions/burst/StickerOptions";
import { useRovingFocus } from "@/ui/system/foundations/behaviours/useRovingFocus";
import { Action } from "@/ui/system/primitives/Action/Action";
import { DistanceTape } from "./DistanceTape";
import { FACETS, type Facet, type FilterPreviews } from "./filterFacets";
import styles from "./FilterPanel.module.css";
import { useFacets } from "./useFacets";
import { useFilterParams } from "./useFilterParams";

/** One facet's question over its cards; picking a chosen card lets go of it. */
function FacetCards({
  facet,
  previews,
}: Readonly<{ facet: Facet; previews: FilterPreviews }>) {
  const row = useRef<HTMLDivElement>(null);
  const { options, on, apply } = useFacets(previews);
  const picked = on(facet);
  useRovingFocus(row, true);

  const pick = (id: string) => {
    if (picked.includes(id)) apply(facet, picked.filter((other) => other !== id));
    else apply(facet, facet.multi ? [...picked, id] : [id]);
  };

  return (
    <section className={styles.section}>
      <h3 className={styles.title}>{facet.question}</h3>
      <StickerOptions
        ref={row}
        compact
        label={facet.label}
        multiple={facet.multi}
        choices={options(facet)}
        isPicked={(id) => picked.includes(id)}
        onPick={pick}
      />
    </section>
  );
}

/**
 * Every filter but species, one under the other, for the phone sheet.
 * @param previews pet count per filter choice
 */
export function FilterPanel({ previews }: Readonly<{ previews: FilterPreviews }>) {
  const { query, count, setFilter, clear } = useFilterParams();
  return (
    <div className={styles.panel}>
      {FACETS.map((facet) => (
        <FacetCards key={facet.label} facet={facet} previews={previews} />
      ))}
      <section className={styles.section}>
        <h3 className={styles.title}>How far?</h3>
        <DistanceTape
          value={query.radius}
          onCommit={(km) => setFilter("radius", String(km))}
        />
      </section>
      <div className={styles.footer}>
        <Action
          emphasis="secondary"
          size="small"
          aria-pressed={query.reserved === true}
          onClick={() => setFilter("reserved", query.reserved ? undefined : "1")}
        >
          Include reserved
        </Action>
        {count > 0 && (
          <Action emphasis="quiet" size="small" onClick={clear}>
            Clear filters
          </Action>
        )}
      </div>
    </div>
  );
}
