"use client";

import type { ReactNode } from "react";
import type { BrowseQuery } from "@/application/dto/browsePets";
import { ChipGroup, ChipToggle } from "@/ui/design-system/primitives/Chips";
import { Switch } from "@/ui/design-system/primitives/Switch";
import {
  AGES,
  ANY,
  DISTANCES,
  SEXES,
  SIZES,
  SPECIES,
  TRAITS,
} from "./filterOptions";
import styles from "./FilterPanel.module.css";
import type { FilterKey } from "./useFilterParams";

type Props = Readonly<{
  query: BrowseQuery;
  count: number;
  onChange: (key: FilterKey, value: string | undefined) => void;
  onClear: () => void;
}>;

/** A titled row of the panel, split from the next one by a hairline. */
function Section({
  title,
  children,
}: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <section className={styles.section}>
      <h3 className={styles.title}>{title}</h3>
      {children}
    </section>
  );
}

/**
 * Every browse filter as one form; shown in the left rail and in the sheet.
 * @param query current filters
 * @param count how many filters are set
 * @param onChange sets a filter, or clears it when the value is undefined
 * @param onClear resets all filters
 */
export function FilterPanel({ query, count, onChange, onClear }: Props) {
  const pick = (key: FilterKey) => (value: string) =>
    onChange(key, value === ANY ? undefined : value);
  const flag = (key: FilterKey) => (on: boolean) =>
    onChange(key, on ? "1" : undefined);

  return (
    <div className={styles.panel}>
      <ChipGroup
        label="Species"
        look="tile"
        options={SPECIES}
        value={query.species ?? ANY}
        onChange={pick("species")}
      />
      <Section title="Age">
        <ChipGroup
          label="Age"
          options={AGES}
          value={query.age ?? ANY}
          onChange={pick("age")}
        />
      </Section>
      <Section title="Size">
        <ChipGroup
          label="Size"
          options={SIZES}
          value={query.size ?? ANY}
          onChange={pick("size")}
        />
      </Section>
      <Section title="Sex">
        <ChipGroup
          label="Sex"
          options={SEXES}
          value={query.sex ?? ANY}
          onChange={pick("sex")}
        />
      </Section>
      <Section title="Good with">
        <div className={styles.toggles}>
          {TRAITS.map(({ key, label, icon }) => (
            <ChipToggle
              key={key}
              label={label}
              icon={icon}
              pressed={query[key] === true}
              onChange={flag(key)}
            />
          ))}
        </div>
      </Section>
      <Section title="Distance">
        <ChipGroup
          label="Distance"
          options={DISTANCES}
          value={query.radius === undefined ? ANY : String(query.radius)}
          onChange={pick("radius")}
        />
      </Section>
      <div className={styles.footer}>
        <Switch
          label="Include reserved"
          checked={query.reserved === true}
          onChange={(e) => flag("reserved")(e.target.checked)}
        />
        {count > 0 && (
          <button type="button" className={styles.clear} onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
