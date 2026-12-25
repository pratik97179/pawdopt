"use client";

import { useRef } from "react";
import { ItemTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { IconAction } from "@/ui/system/primitives/IconAction/IconAction";
import { Tape } from "@/ui/system/primitives/Tape/Tape";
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
          <Tape tint="sand" turn={-1}>
            Closest to you
          </Tape>
        </h2>
        <div className={styles.arrows}>
          <IconAction
            icon="chevron-left"
            label="Scroll closest pets back"
            size="small"
            onClick={() => scroll(-1)}
          />
          <IconAction
            icon="chevron-right"
            label="Scroll closest pets forward"
            size="small"
            onClick={() => scroll(1)}
          />
        </div>
      </header>
      <ul ref={row} className={styles.row}>
        {pets.map((pet, i) => (
          <ItemTransition key={pet.id}>
            <li>
              <PetTile pet={pet} index={i} spot="shelf" sizes="12rem" />
            </li>
          </ItemTransition>
        ))}
      </ul>
    </section>
  );
}
