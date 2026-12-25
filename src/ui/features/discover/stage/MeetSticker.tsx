import Link from "next/link";
import type { Species } from "@/domain/pet/Pet";
import { Doodle } from "./Doodle";
import styles from "./MeetSticker.module.css";
import { units } from "./units";

const HEIGHT = 96;
/** Average width of a letter on the sticker, in units. */
const LETTER = 13.4;
/** Head and tail of the fish, or the two ends of the bone. */
const ENDS = { cat: 118, dog: 96 } as const;
/** As wide as the sticker may get; a longer name is shortened on it. */
const WIDEST = 340;

/** The outline of a bone, as long as asked. */
const bone = (w: number) =>
  `M36 24C36 4 8 2 7 24c0 9 4 15 10 20-8 4-14 12-12 24 4 22 34 20 35 2C${w * 0.35} 74 ${w * 0.65} 73 ${w - 38} 71c2 19 31 20 33-2 1-11-5-19-12-23 7-5 11-12 10-21C${w - 10} 3 ${w - 37} 5 ${w - 38} 25C${w * 0.65} 22 ${w * 0.35} 23 36 24Z`;

/** The outline of a fish's body, as long as asked. */
const fish = (w: number) =>
  `M4 50C22 20 70 6 ${w / 2 - 10} 7C${w - 90} 8 ${w - 62} 28 ${w - 46} 48C${w - 64} 72 ${w - 92} 90 ${w / 2 - 10} 90C70 90 22 78 4 50Z`;

const tail = (w: number) =>
  `M${w - 62} 48C${w - 40} 34 ${w - 24} 14 ${w - 6} 12c-8 22-8 50 1 72C${w - 24} 82 ${w - 40} 62 ${w - 62} 48Z`;

/**
 * The way to a pet's page: a bone sticker for a dog, a fish for a cat, as long as the name needs.
 * @param name the pet's name
 * @param species decides the shape
 * @param href the pet's page
 * @param onFollow called as the link is followed
 */
export function MeetSticker({
  name,
  species,
  href,
  onFollow,
}: Readonly<{ name: string; species: Species; href: string; onFollow: () => void }>) {
  const cat = species === "cat";
  const words = Math.round((name.length + 5) * LETTER);
  const width = Math.min(WIDEST, words + ENDS[species]);
  const shine = `M${cat ? "64 27" : "58 33"}h${Math.round((width - ENDS[species]) * 0.42)}`;
  return (
    <Link
      href={href}
      className={styles.meet}
      style={{ width: units(width), height: units(HEIGHT) }}
      onClick={onFollow}
    >
      <Doodle width={width} height={HEIGHT}>
        {cat && <path className={styles.body} d={tail(width)} />}
        <path className={styles.body} d={cat ? fish(width) : bone(width)} />
        <path className={styles.shine} d={shine} />
        {cat && (
          <>
            <circle className={styles.eye} cx="34" cy="44" r="5" />
            <path strokeWidth="4" d="M50 30c8 12 8 26 0 38" />
          </>
        )}
      </Doodle>
      <span className={styles.words} data-species={species}>
        Meet {name}
      </span>
    </Link>
  );
}
