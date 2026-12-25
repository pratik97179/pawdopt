"use client";

import type { ReactNode } from "react";
import type { BrowseQuery } from "@/application/dto/browsePets";
import { ChipSet } from "@/ui/system/compositions/ChipSet/ChipSet";
import { Segments } from "@/ui/system/compositions/Segments/Segments";
import { Switch } from "@/ui/system/primitives/Switch/Switch";
import { Action } from "@/ui/system/primitives/Action/Action";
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
  const pick = (key: FilterKey) => (value: string | null) =>
    onChange(key, value === null || value === ANY ? undefined : value);
  const flag = (key: FilterKey) => (on: boolean) =>
    onChange(key, on ? "1" : undefined);
  const traits = TRAITS.filter(({ key }) => query[key] === true).map(
    ({ key }) => key,
  );
  const setTraits = (next: readonly string[]) => {
    for (const { key } of TRAITS) {
      if (next.includes(key) !== traits.includes(key))
        flag(key)(next.includes(key));
    }
  };

  return (
    <div className={styles.panel}>
      <Segments
        label="Species"
        choices={SPECIES}
        value={query.species ?? ANY}
        onValueChange={pick("species")}
      />
      <Section title="Age">
        <ChipSet
          label="Age"
          choices={AGES}
          value={query.age ?? ANY}
          onValueChange={pick("age")}
        />
      </Section>
      <Section title="Size">
        <ChipSet
          label="Size"
          choices={SIZES}
          value={query.size ?? ANY}
          onValueChange={pick("size")}
        />
      </Section>
      <Section title="Sex">
        <ChipSet
          label="Sex"
          choices={SEXES}
          value={query.sex ?? ANY}
          onValueChange={pick("sex")}
        />
      </Section>
      <Section title="Good with">
        <ChipSet
          multiple
          label="Good with"
          choices={TRAITS.map(({ key, label, icon }) => ({
            value: key,
            label,
            icon,
          }))}
          value={traits}
          onValueChange={setTraits}
        />
      </Section>
      <Section title="Distance">
        <ChipSet
          label="Distance"
          choices={DISTANCES}
          value={query.radius === undefined ? ANY : String(query.radius)}
          onValueChange={pick("radius")}
        />
      </Section>
      <div className={styles.footer}>
        <Switch
          label="Include reserved"
          checked={query.reserved === true}
          onCheckedChange={flag("reserved")}
        />
        {count > 0 && (
          <Action emphasis="quiet" size="small" onClick={onClear}>
            Clear filters
          </Action>
        )}
      </div>
    </div>
  );
}
