"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Locality } from "@/application/ports/LocalityRepository";
import { TextField } from "@/ui/design-system/primitives/TextField";
import styles from "./AreaPicker.module.css";

/**
 * Searchable list of localities driven from the filter field.
 * @param localities every locality, sorted by name
 * @param selectedId the locality currently used for distance
 * @param onSelect called with the chosen locality
 */
export function LocalityList({
  localities,
  selectedId,
  onSelect,
}: Readonly<{
  localities: readonly Locality[];
  selectedId: string;
  onSelect: (locality: Locality) => void;
}>) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const wrapper = useRef<HTMLDivElement>(null);
  const listId = useId();

  const needle = query.trim().toLowerCase();
  const shown = localities.filter((l) => l.name.toLowerCase().includes(needle));
  const current = Math.min(active, Math.max(0, shown.length - 1));

  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      wrapper.current?.querySelector("input")?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    wrapper.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [current, needle]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(Math.min(current + 1, shown.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(Math.max(current - 1, 0));
    } else if (e.key === "Enter" && shown[current]) {
      e.preventDefault();
      onSelect(shown[current]);
    }
  };

  return (
    <div ref={wrapper} className={styles.picker}>
      <TextField
        label="Find an area"
        type="search"
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={
          shown[current] ? `${listId}-${shown[current].id}` : undefined
        }
        autoComplete="off"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} role="listbox" aria-label="Areas" className={styles.list}>
        {shown.map((locality, i) => (
          <li
            key={locality.id}
            id={`${listId}-${locality.id}`}
            role="option"
            aria-selected={i === current}
            data-current={locality.id === selectedId || undefined}
            className={styles.option}
            onClick={() => onSelect(locality)}
          >
            {locality.name}
          </li>
        ))}
      </ul>
      {shown.length === 0 ? (
        <p className={styles.none}>No area matches “{query}”.</p>
      ) : null}
    </div>
  );
}
