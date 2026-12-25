import type { ReactNode } from "react";
import { DoodleInk } from "./Doodle";
import styles from "./StageLayout.module.css";

/**
 * Where everything on the large Discover page stands: the answers, the rug with the hearted pets
 * under it, and the name beside it. Every part has a column and height of its own, so none can
 * run into another at any window size.
 * @param answers the adopter's home, and what fits it
 * @param pet who stands on the rug
 * @param pile the hearted pets
 * @param name what is said about the pet
 * @param corner what lives in the bottom corner
 * @param busy marks the pet as updating while new matches load
 */
export function StageLayout({
  answers,
  pet,
  pile,
  name,
  corner,
  busy = false,
}: Readonly<{
  answers: ReactNode;
  pet: ReactNode;
  pile?: ReactNode;
  name: ReactNode;
  corner?: ReactNode;
  busy?: boolean;
}>) {
  return (
    <div className={styles.stage} data-stage>
      <DoodleInk />
      <div className={styles.board}>
        <div className={styles.answers}>{answers}</div>
        <div className={styles.middle}>
          <div className={styles.pet} data-busy={busy || undefined} aria-busy={busy || undefined} data-clear>
            {/* eslint-disable-next-line @next/next/no-img-element -- fixed art, already sized */}
            <img className={styles.rug} src="/stage/rug.webp" alt="" loading="lazy" draggable={false} />
            {pet}
          </div>
          {pile}
        </div>
        <div className={styles.name} data-busy={busy || undefined}>
          {name}
        </div>
        {corner}
      </div>
    </div>
  );
}
