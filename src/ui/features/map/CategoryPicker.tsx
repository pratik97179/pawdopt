"use client";

import { useRef } from "react";
import { useRovingFocus } from "@/ui/system/foundations/behaviours/useRovingFocus";
import { CrayonLine } from "@/ui/system/primitives/DoodleWord/DoodleWord";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import styles from "./CategoryPicker.module.css";
import { CATEGORIES, type Category } from "./places";

/**
 * What the map shows, picked by pressing who goes there: pets, vets or pet
 * stores, each with how many are near. A radiogroup and one Tab stop.
 * @param value the chosen category
 * @param counts places of each category inside the radius, or null while loading
 * @param onValueChange called with the category picked
 */
export function CategoryPicker({
  value,
  counts,
  onValueChange,
}: Readonly<{
  value: Category;
  counts: Readonly<Record<Category, number>> | null;
  onValueChange: (category: Category) => void;
}>) {
  const group = useRef<HTMLDivElement>(null);
  useRovingFocus(group, true);

  return (
    <div ref={group} role="radiogroup" aria-label="Show on map" className={styles.picks}>
      {CATEGORIES.map(({ id, label, one, many, sticker }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={id === value}
          aria-label={counts ? `${label}, ${counts[id]} near you` : label}
          className={styles.pick}
          onClick={() => onValueChange(id)}
        >
          <span className={styles.art}>
            <Sticker name={sticker} sizes="6rem" />
          </span>
          <span className={`${styles.word} cutout`}>
            {counts ? (
              counts[id]
            ) : (
              <span className={styles.blank}>
                <Placeholder height="0.85em" />
              </span>
            )}{" "}
            {counts?.[id] === 1 ? one : many}
            {id === value && <CrayonLine />}
          </span>
        </button>
      ))}
    </div>
  );
}
