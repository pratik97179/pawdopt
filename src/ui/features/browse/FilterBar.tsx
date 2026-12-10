"use client";

import { PhotoBurst } from "@/ui/design-system/patterns/PhotoBurst/PhotoBurst";
import { Flow } from "@/ui/system/foundations/motion/Flow";
import { SegmentedControl } from "@/ui/design-system/primitives/SegmentedControl";
import {
  choiceId,
  FACETS,
  type Facet,
  type FacetChoice,
  type FilterPreviews,
} from "./filterFacets";
import { DistanceDial } from "./DistanceDial";
import { ANY, SPECIES } from "./filterOptions";
import styles from "./FilterBar.module.css";
import { useFilterParams } from "./useFilterParams";

const pets = (n: number) => `${n} ${n === 1 ? "pet" : "pets"}`;

/**
 * One filter row: species as a pill segment on the left; on the right, a photo
 * burst pill per filter, distance as a slider burst and the reserved toggle.
 * Hidden below bp-medium, where the sheet holds every filter.
 * @param previews pet count and photo per filter choice
 * @param total pets the current filters show
 */
export function FilterBar({
  previews,
  total,
}: Readonly<{ previews: FilterPreviews; total: number }>) {
  const { query, setFilter, setFilters } = useFilterParams();
  const isOn = (c: FacetChoice) =>
    c.value === "1" ? query[c.param] === true : String(query[c.param]) === c.value;

  const shown = (facet: Facet) => {
    const on = facet.choices.filter(isOn);
    if (on.length === 0) return null;
    if (!facet.multi) return on[0]!.label;
    return on.length === 1
      ? `${facet.label} ${on[0]!.label.toLowerCase()}`
      : `${facet.label} ${on.length}`;
  };

  const toggle = (facet: Facet, c: FacetChoice) =>
    setFilter(c.param, facet.multi && isOn(c) ? undefined : c.value);

  const summary = (
    <>
      Showing <b>{pets(total)}</b>
    </>
  );

  const clear = (facet: Facet) =>
    setFilters(Object.fromEntries(facet.choices.map((c) => [c.param, undefined])));

  return (
    <div className={styles.bar} role="group" aria-label="Filters">
      <SegmentedControl
        label="Species"
        size="sm"
        segments={SPECIES}
        value={query.species ?? ANY}
        onChange={(v) => setFilter("species", v === ANY ? undefined : v)}
      />
      <Flow>
        <div className={styles.pills}>
          {FACETS.map((facet) => (
            <PhotoBurst
              key={facet.label}
              label={facet.label}
              value={shown(facet)}
              question={facet.question}
              clearLabel={facet.clear}
              multi={facet.multi}
              choices={facet.choices.map((c) => {
                const preview = previews[choiceId(c)];
                return {
                  id: choiceId(c),
                  label: c.label,
                  detail: pets(preview?.total ?? 0),
                  photo: preview?.photo ?? null,
                  selected: isOn(c),
                };
              })}
              summary={summary}
              onToggle={(id) => toggle(facet, facet.choices.find((c) => choiceId(c) === id)!)}
              onClear={() => clear(facet)}
            />
          ))}
          <PhotoBurst
            label="Distance"
            value={query.radius === undefined ? null : `${query.radius} km`}
            question="How far?"
            clearLabel="Any distance"
            multi={false}
            summary={summary}
            onClear={() => setFilter("radius", undefined)}
          >
            <DistanceDial
              value={query.radius}
              onCommit={(km) => setFilter("radius", String(km))}
            />
          </PhotoBurst>
          <button
            type="button"
            className={styles.toggle}
            aria-pressed={query.reserved === true}
            onClick={() => setFilter("reserved", query.reserved ? undefined : "1")}
          >
            Include reserved
          </button>
        </div>
      </Flow>
    </div>
  );
}
