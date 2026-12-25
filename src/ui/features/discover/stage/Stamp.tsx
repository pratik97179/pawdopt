import type { Species } from "@/domain/pet/Pet";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import styles from "./Stamp.module.css";

const FRAMES = ["#e9785c", "#7fabc6", "#9cc08a", "#f2bd57", "#b7a0da"] as const;
const TOOTH = 12;

/** Centres of the holes along the stamp's four edges. */
const HOLES = [
  ...Array.from({ length: 9 }, (_, i) => [4 + i * TOOTH, 2]),
  ...Array.from({ length: 9 }, (_, i) => [4 + i * TOOTH, 122]),
  ...Array.from({ length: 9 }, (_, i) => [2, 14 + i * TOOTH]),
  ...Array.from({ length: 9 }, (_, i) => [102, 14 + i * TOOTH]),
] as const;

/** The postmark's wavy line, a little lower each time. */
const wave = (y: number) => `M66 ${y}c-5-4-8 4-13 0s-8 4-13 0`;

/**
 * A pet's postage stamp: perforated paper, a coloured frame, its photo and a postmark.
 * @param id the pet, which decides the frame's colour
 * @param photo its picture, or null for a sticker of its kind
 * @param species the kind
 */
export function Stamp({
  id,
  photo,
  species,
}: Readonly<{ id: string; photo: string | null; species: Species }>) {
  const frame = FRAMES[id.charCodeAt(id.length - 1) % FRAMES.length];
  return (
    <span className={styles.stamp}>
      <svg viewBox="0 0 104 124" aria-hidden="true">
        <mask id={`stamp-${id}`}>
          <rect x="2" y="2" width="100" height="120" fill="#fff" />
          {HOLES.map(([x, y]) => (
            <circle key={`${x} ${y}`} cx={x} cy={y} r="3.7" />
          ))}
        </mask>
        <rect className={styles.paper} width="104" height="124" mask={`url(#stamp-${id})`} />
        <path
          className={styles.frame}
          fill={frame}
          d="M14 15C38 13 66 15 90 14C91 46 89 78 90 109C66 111 38 109 14 110C13 78 15 46 14 15Z"
        />
      </svg>
      <span className={styles.photo}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- already stored at the size shown
          <img src={photo} alt="" loading="lazy" draggable={false} />
        ) : (
          <Sticker name={species} sizes="6rem" />
        )}
      </span>
      <svg className={styles.postmark} viewBox="0 0 104 124" aria-hidden="true">
        <g transform="rotate(-14 78 22)">
          <circle cx="82" cy="22" r="14" />
          <circle cx="82" cy="22" r="10" />
          <path d={`${wave(16)}${wave(23)}${wave(30)}`} />
        </g>
      </svg>
    </span>
  );
}
