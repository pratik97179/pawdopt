import type { CSSProperties, ReactNode } from "react";
import type { Mat } from "../../foundations/tokens/tokens";
import type { StickerName } from "../Sticker/names";
import { stickerSides } from "../Sticker/sides";
import { Sticker } from "../Sticker/Sticker";
import styles from "./DoodleWord.module.css";

/** Colours a cut-out word can be printed in. */
export type Lettering = Mat | "sun" | "pencil";

/** Two quick crayon strokes under what is chosen. */
export function CrayonLine() {
  return (
    <svg className={styles.line} viewBox="0 0 56 12" preserveAspectRatio="none" aria-hidden="true">
      <path d="M3 5.6c4.6-2.100 8.8-1.500 13.6-2.300 5-.7 9.700-.2 14.5-.4 8 .5 15 .9 22-1M10 9.5c5-1.400 9.6-.9 14.5-1.700 7-.6 13.600-.2 20.5.5" />
    </svg>
  );
}

/**
 * What a pressable thing on the board looks like: a doodle with its word cut out of paper, set
 * close together however wide the drawing is. Put it in a button or link that carries `press`.
 * @param sticker the doodle
 * @param tint colour the word is printed in
 * @param stacked the word stands under the doodle instead of beside it
 * @param chosen underlines the word in crayon
 * @param count small number stuck on the doodle's corner; none when 0
 * @param children the word
 */
export function DoodleWord({
  sticker,
  tint,
  stacked = false,
  chosen = false,
  count = 0,
  children,
}: Readonly<{
  sticker: StickerName;
  tint: Lettering;
  stacked?: boolean;
  chosen?: boolean;
  count?: number;
  children: ReactNode;
}>) {
  const [left, right] = stickerSides[sticker] ?? [0, 0];
  return (
    <span
      className={styles.pair}
      data-stacked={stacked || undefined}
      style={
        {
          "--left": left,
          "--right": right,
          color: `var(--lettering-${tint})`,
        } as CSSProperties
      }
    >
      <span className={styles.doodle}>
        <Sticker name={sticker} sizes="6rem" />
        {count > 0 && <span className={styles.count}>{count}</span>}
      </span>
      <span className={`${styles.word} cutout`}>
        {children}
        {chosen && <CrayonLine />}
      </span>
    </span>
  );
}

/** Class for the button or link around a `DoodleWord`. */
export const press = styles.press!;
