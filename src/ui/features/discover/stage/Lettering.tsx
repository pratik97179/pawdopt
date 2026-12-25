import type { CSSProperties } from "react";
import styles from "./Lettering.module.css";
import { units } from "./units";

export type LetteringTint = "coral" | "blue" | "plum" | "mustard";

const LARGEST = 46;
const SMALLEST = 24;
/** Average width of a letter against its size. */
const LETTER = 0.57;
/** Letters a line may have before the words are set on two. */
const ONE_LINE = 15;

/**
 * Breaks words over two lines when they are long: before "with", or as evenly as they allow.
 * @param words what it says
 * @returns one or two lines
 */
function linesOf(words: string): readonly string[] {
  if (words.length <= ONE_LINE || !words.includes(" ")) return [words];
  const joined = words.indexOf(" with ");
  if (joined > 0) return [words.slice(0, joined), words.slice(joined + 1)];
  const parts = words.split(" ");
  const splits = parts.slice(1).map((_, i) => [
    parts.slice(0, i + 1).join(" "),
    parts.slice(i + 1).join(" "),
  ]);
  return splits.reduce((best, one) =>
    Math.max(...one.map((l) => l.length)) < Math.max(...best.map((l) => l.length)) ? one : best,
  );
}

/**
 * Words cut out of paper letter by letter, each a little askew. As large as fits its room; what
 * still does not fit is cut short.
 * @param words what it says
 * @param tint colour it is printed in
 * @param room width it may take, in units
 */
export function Lettering({
  words,
  tint,
  room,
}: Readonly<{ words: string; tint: LetteringTint; room: number }>) {
  const rows = linesOf(words);
  const longest = Math.max(...rows.map((row) => row.length));
  const size = Math.max(SMALLEST, Math.min(LARGEST, room / (longest * LETTER)));
  const style: CSSProperties = { fontSize: units(size), maxWidth: units(room) };
  return (
    <span className={styles.words} data-tint={tint} data-lines={rows.length} style={style}>
      {rows.map((row) => (
        <span key={row} className={styles.row}>
          {[...row].map((letter, i) => (
            <span key={i} className="cutout">
              {letter === " " ? "\u00a0" : letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
