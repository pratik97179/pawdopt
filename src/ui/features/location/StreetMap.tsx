import Image from "next/image";
import { MAX_RADIUS_KM } from "@/domain/matching/criteria";
import styles from "./StreetMap.module.css";

const WIDTH = 392;
const HEIGHT = 362;
const MIDDLE = { x: 196, y: 172 };
const NEAREST = 24;
const PER_KM = 128 / MAX_RADIUS_KM;

/** Where paw prints are stamped on the drawing, by their distance from its middle. */
const PAWS = [
  [178, 118], [232, 140], [146, 196], [226, 214], [118, 130], [268, 176],
  [92, 208], [190, 268], [284, 96], [60, 118], [318, 236], [122, 282],
  [346, 130], [40, 262], [262, 312],
] as const;

const PAW =
  "M0 2c5 0 9 5 8 9-1 3-5 2-8 2s-7 1-8-2c-1-4 3-9 8-9zM-9-3a3 4 0 1 0 .1 0zM-3.500-9a3 4 0 1 0 .1 0zM3.500-9a3 4 0 1 0 .1 0zM9-3a3 4 0 1 0 .1 0z";

/**
 * A drawn town, not a chart of a real one: a pin in the middle and a crayon
 * ring that widens with the distance, darkening the paw prints inside it.
 * @param km how far the ring reaches, or null for no place yet
 */
export function StreetMap({ km }: Readonly<{ km: number | null }>) {
  const reach = km === null ? 0 : NEAREST + km * PER_KM;
  return (
    <div className={styles.map} aria-hidden="true">
      <Image className={styles.town} src="/board/town.webp" alt="" fill sizes="27rem" draggable={false} />
      <svg className={styles.marks} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid slice">
        {PAWS.map(([x, y], i) => (
          <path
            key={i}
            d={PAW}
            className={styles.paw}
            data-near={Math.hypot(x - MIDDLE.x, y - MIDDLE.y) <= reach || undefined}
            transform={`translate(${x} ${y}) rotate(${((i * 47) % 50) - 25})`}
          />
        ))}
        {km === null ? null : (
          <>
            <circle className={styles.ring} cx={MIDDLE.x} cy={MIDDLE.y} style={{ r: reach }} />
            <circle className={styles.again} cx={MIDDLE.x + 2} cy={MIDDLE.y - 1} style={{ r: reach + 3 }} />
            <image
              className={styles.pin}
              href="/stickers/place.webp"
              x={MIDDLE.x - 24}
              y={MIDDLE.y - 48}
              width="48"
              height="50"
            />
          </>
        )}
      </svg>
    </div>
  );
}
