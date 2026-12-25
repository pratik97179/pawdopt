import Link from "next/link";
import type { Species } from "@/domain/pet/Pet";
import { Doodle } from "./Doodle";
import styles from "./MeetSticker.module.css";
import { MEET_TOYS, type MeetToy } from "./MeetToys";
import { units } from "./units";

/** Longest name a round toy has room for. */
const ROUND = 6;
const TOYS = { cat: ["yarn", "mouse"], dog: ["ball", "bone"] } as const;
/** Largest and smallest size of the name; what does not fit at the smallest is cut short. */
const LARGEST = 30;
const SMALLEST = 16;
/** Size of the word "Meet" above a name. */
const LEAD = 17;
/** Average width of a letter against its size. */
const LETTER = 0.56;

/** As large as the words can be in a width. */
const sizeOf = (words: string, width: number) =>
  Math.max(SMALLEST, Math.min(LARGEST, width / (words.length * LETTER)));

/**
 * The button to a pet's page: a thick toy for its kind with the words stuck on it, round for a
 * short name and long for a longer one. It sinks when pressed.
 * @param name the pet's name
 * @param species its kind
 * @param href the pet's page
 * @param onFollow called as the link is followed
 */
export function MeetSticker({
  name,
  species,
  href,
  onFollow,
}: Readonly<{ name: string; species: Species; href: string; onFollow: () => void }>) {
  const toy: MeetToy = TOYS[species][name.length <= ROUND ? 0 : 1];
  const { width, height, room, drawing } = MEET_TOYS[toy];
  const [left, top, across, down] = room;
  const whole = `Meet ${name}`;
  const rows: readonly (readonly [string, number])[] =
    toy === "bone"
      ? [[whole, sizeOf(whole, across)]]
      : [["Meet", LEAD], [name, sizeOf(name, across)]];
  return (
    <Link
      href={href}
      className={styles.meet}
      style={{ width: units(width), height: units(height) }}
      aria-label={whole}
      onClick={onFollow}
    >
      <Doodle width={width} height={height}>
        <g strokeWidth="4">{drawing}</g>
      </Doodle>
      <span
        className={styles.room}
        style={{ left: units(left), top: units(top), width: units(across), height: units(down) }}
      >
        {rows.map(([words, size]) => (
          <span key={words} className={`${styles.words} cutout`} style={{ fontSize: units(size) }}>
            {words}
          </span>
        ))}
      </span>
    </Link>
  );
}
