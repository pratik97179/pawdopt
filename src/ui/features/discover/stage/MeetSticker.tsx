import Link from "next/link";
import type { Species } from "@/domain/pet/Pet";
import { Doodle } from "./Doodle";
import styles from "./MeetSticker.module.css";
import { units } from "./units";

const WIDTH = 330;
const HEIGHT = 92;
/** Size of the words when they are short, and the smallest long ones get before they are cut. */
const LARGEST = 33;
const SMALLEST = 18;
/** Average width of a letter against its size. */
const LETTER = 0.57;
/** Where each toy leaves room for words: distance from its left, and width. */
const ROOM = { cat: [88, 180], dog: [48, 234] } as const;

function Mouse() {
  return (
    <>
      <path d="M272 68C298 88 320 72 306 54C298 42 310 30 324 36" />
      <path className={styles.toy} d="M6 70C14 42 48 20 104 15C170 8 250 10 272 40C284 58 280 84 262 88C190 92 110 91 40 90C18 90 2 82 6 70Z" />
      <path className={styles.toy} d="M58 38C44 28 48 4 68 3C88 2 94 24 84 36C77 44 66 44 58 38Z" />
      <path className={styles.ear} d="M63 30C56 24 59 12 69 12C79 12 82 24 76 30C72 34 67 34 63 30Z" />
      <path className={styles.eye} d="M42 54C46 54 47 63 42 63S38 54 42 54Z" />
      <path className={styles.nose} d="M2 70C2 62 14 61 15 68C16 76 4 78 2 70Z" />
      <path className={styles.shine} d="M112 24C124 22 136 22 148 21" />
    </>
  );
}

function Bone() {
  return (
    <>
      <path className={styles.toy} d="M52 19C56 -4 20 -6 18 18C-4 20 -4 42 14 47C-4 52 -4 74 18 76C20 98 56 96 52 75C130 78 200 76 278 74C274 96 310 98 313 76C336 74 336 52 317 47C336 42 336 20 313 18C310 -6 274 -4 278 19C200 17 130 16 52 19Z" />
      <path className={styles.shine} d="M62 27C74 26 86 26 98 25" />
    </>
  );
}

/**
 * The button to a pet's page: a thick rubber toy for its kind, a mouse or a bone, with the words
 * stuck on it. It sinks when pressed.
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
  const words = `Meet ${name}`;
  const [left, room] = ROOM[species];
  const size = Math.max(SMALLEST, Math.min(LARGEST, room / (words.length * LETTER)));
  return (
    <Link
      href={href}
      className={styles.meet}
      style={{ width: units(WIDTH), height: units(HEIGHT) }}
      aria-label={words}
      onClick={onFollow}
    >
      <Doodle width={WIDTH} height={HEIGHT}>
        {species === "cat" ? <Mouse /> : <Bone />}
      </Doodle>
      <span className={styles.room} style={{ left: units(left), width: units(room) }}>
        <span className={`${styles.words} cutout`} style={{ fontSize: units(size) }}>
          {words}
        </span>
      </span>
    </Link>
  );
}
