"use client";

import { useRef } from "react";
import { useRovingFocus } from "@/ui/system/foundations/behaviours/useRovingFocus";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { CATEGORIES, type Category } from "./places";
import styles from "./PetMap.module.css";

/**
 * The map's category choice as three postage stamps: the count near the
 * viewer is the stamp's value, the chosen one lifts and takes a postmark.
 * @param value the chosen category
 * @param counts places of each category inside the radius, or null while loading
 * @param onValueChange called with the category picked
 */
export function Stamps({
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
    <div
      ref={group}
      role="radiogroup"
      aria-label="Show on map"
      className={styles.stamps}
    >
      {CATEGORIES.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={id === value}
          aria-label={counts ? `${label}, ${counts[id]} near you` : label}
          data-category={id}
          className={styles.stamp}
          onClick={() => onValueChange(id)}
        >
          <span className={styles.paper} />
          <span className={styles.face}>
            <span className={styles.value}>
              {counts ? (
                counts[id]
              ) : (
                <span className={styles.blank}>
                  <Placeholder height="1.6rem" round="photo" />
                </span>
              )}
              <small>near</small>
            </span>
            <span className={styles.glyph}>
              <Icon name={icon} size={36} />
            </span>
            <span className={styles.name}>{label}</span>
          </span>
          <svg
            className={styles.postmark}
            viewBox="0 0 160 44"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M0 8c10-6 20 6 30 0s20-6 30 0 20 6 30 0 20-6 30 0 20 6 30 0" />
            <path d="M0 22c10-6 20 6 30 0s20-6 30 0 20 6 30 0 20-6 30 0 20 6 30 0" />
            <path d="M0 36c10-6 20 6 30 0s20-6 30 0 20 6 30 0 20-6 30 0 20 6 30 0" />
          </svg>
        </button>
      ))}
    </div>
  );
}
