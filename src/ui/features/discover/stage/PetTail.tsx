import type { Species } from "@/domain/pet/Pet";
import { Doodle } from "./Doodle";
import styles from "./PetTail.module.css";
import { units } from "./units";

const CAT = "M4 112C34 120 54 98 44 70C36 48 42 26 56 20";

/**
 * A cat's or dog's tail showing past the left of the photo it stands behind. Coloured like the fur around it.
 * @param species whose tail
 * @param x where it leaves the photo, from the left of what it stands in, in units
 * @param y where it leaves the photo, from the top, in units
 */
export function PetTail({ species, x, y }: Readonly<{ species: Species; x: number; y: number }>) {
  return (
    <span className={styles.tail} style={{ left: units(x), top: units(y) }}>
      <Doodle width={70} height={124} x={-14} y={-112}>
        {species === "cat" ? (
          <>
            <path d={CAT} strokeWidth="29" />
            <path className={styles.fur} d={CAT} strokeWidth="19" />
            <path className={styles.tip} d={CAT} strokeWidth="19" pathLength="100" />
          </>
        ) : (
          <path
            className={styles.coat}
            d="M0 92C24 90 36 72 34 46C33 30 42 14 56 8C68 30 72 62 58 88C46 110 24 122 0 122Z"
          />
        )}
      </Doodle>
    </span>
  );
}
