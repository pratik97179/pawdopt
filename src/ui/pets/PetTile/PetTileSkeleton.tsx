import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { Print } from "@/ui/system/primitives/Print/Print";
import styles from "./PetTile.module.css";
import { tileLook } from "./tileLook";

/**
 * A photo card already pinned to the board, its picture and words still to come.
 * @param index place in its row or grid, which sets the tilt and the pin
 */
export function PetTileSkeleton({ index }: Readonly<{ index: number }>) {
  const { tilt, pin } = tileLook(index);
  return (
    <Print
      turn={tilt}
      pin={pin.tone}
      pinShift={pin.shift}
      media={<Placeholder height="100%" round="photo" />}
    >
      <span className={styles.blank}>
        <Placeholder width="60%" height="1.1rem" />
        <Placeholder width="80%" height="0.8rem" />
      </span>
    </Print>
  );
}
