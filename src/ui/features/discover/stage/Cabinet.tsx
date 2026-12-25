"use client";

import { useRef } from "react";
import styles from "./Cabinet.module.css";
import { Cat, type CatHandle } from "./Cat";
import { Toy } from "./Toy";
import { TOYS, useToys, type Spot, type ToyId } from "./toys";

/** How near the cat's face the fish has to be dropped, in px. */
const FEEDS_PX = 90;

/**
 * The cat's cabinet, tucked into the corner until someone reaches for it. It holds toys that can
 * be laid anywhere on the board; the fish can be fed to the cat.
 */
export function Cabinet() {
  const corner = useRef<HTMLDivElement>(null);
  const cat = useRef<CatHandle>(null);
  const { spots, put, tidy } = useToys(corner);

  const drop = (id: ToyId, spot: Spot | null, at: Readonly<{ x: number; y: number }>) => {
    const face = cat.current!.face();
    if (id === "fish" && spot && Math.hypot(at.x - face.x, at.y - face.y) < FEEDS_PX) {
      cat.current!.please();
      put(id, null);
      return;
    }
    put(id, spot);
  };

  return (
    <div ref={corner} className={styles.corner} data-clear>
      <div className={styles.cabinet}>
        <div className={styles.shelves} data-raises>
          <span className={styles.art} style={{ backgroundImage: "url(/stage/cabinet.webp)" }} />
        </div>
        <button type="button" className={styles.drawer} data-raises onClick={tidy}>
          <span className={styles.art} style={{ backgroundImage: "url(/stage/drawer.webp)" }} />
          <span className={`${styles.words} cutout`}>Tidy up</span>
        </button>
        <Cat ref={cat} />
      </div>
      {TOYS.map((toy) => (
        <Toy
          key={toy.id}
          toy={toy}
          spot={spots[toy.id] ?? null}
          corner={corner}
          onDrop={(spot, at) => drop(toy.id, spot, at)}
        />
      ))}
    </div>
  );
}
