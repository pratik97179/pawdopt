"use client";

import { useRef } from "react";
import { useRovingFocus } from "@/ui/system/foundations/behaviours/useRovingFocus";
import { CrayonLine } from "@/ui/system/primitives/DoodleWord/DoodleWord";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { ANY, SPECIES } from "./filterOptions";
import styles from "./SpeciesPicker.module.css";
import { useFilterParams } from "./useFilterParams";

/**
 * Dogs, cats or both, picked by pressing the animal stuck on the board. The
 * chosen one stands off the board with its word underlined. A radiogroup and
 * one Tab stop: arrows move and select.
 */
export function SpeciesPicker() {
  const { query, setFilter } = useFilterParams();
  const group = useRef<HTMLDivElement>(null);
  const current = query.species ?? ANY;
  useRovingFocus(group, true);

  return (
    <div ref={group} role="radiogroup" aria-label="Species" className={styles.picks}>
      {SPECIES.map(({ value, label, stickers }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={value === current}
          className={styles.pick}
          onClick={() => setFilter("species", value === ANY ? undefined : value)}
        >
          <span className={styles.animals}>
            {stickers.map((name) => (
              <span key={name} className={styles.animal}>
                <Sticker name={name} sizes="7rem" />
              </span>
            ))}
          </span>
          <span className={`${styles.word} cutout`}>
            {label}
            {value === current && <CrayonLine />}
          </span>
        </button>
      ))}
    </div>
  );
}
