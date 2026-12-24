"use client";

import { useRef } from "react";
import { ItemTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { PetTile, type PetTileData } from "@/ui/pets/PetTile/PetTile";
import styles from "./NearbyShelf.module.css";

/**
 * One sideways row of the closest pets that fit the filters, above the full list.
 * Arrow buttons scroll it by most of its width; touch and trackpads scroll it natively.
 * @param pets closest pets first
 */
export function NearbyShelf({
  pets,
}: Readonly<{ pets: readonly PetTileData[] }>) {
  const row = useRef<HTMLUListElement>(null);
  const scroll = (direction: 1 | -1) =>
    row.current?.scrollBy({
      left: direction * row.current.clientWidth * 0.8,
      behavior: "smooth",
    });

  return (
    <section className={styles.shelf} aria-labelledby="nearby-title">
      <header className={styles.head}>
        <h2 id="nearby-title" className={styles.title}>
          Closest to you
        </h2>
        <div className={styles.arrows}>
          <button
            type="button"
            aria-label="Scroll closest pets back"
            onClick={() => scroll(-1)}
          >
            <Icon name="chevron-left" size={16} />
          </button>
          <button
            type="button"
            aria-label="Scroll closest pets forward"
            onClick={() => scroll(1)}
          >
            <Icon name="chevron-right" size={16} />
          </button>
        </div>
      </header>
      <ul ref={row} className={styles.row}>
        {pets.map((pet) => (
          <ItemTransition key={pet.id}>
            <li>
              <PetTile pet={pet} spot="shelf" sizes="15rem" />
            </li>
          </ItemTransition>
        ))}
      </ul>
    </section>
  );
}
