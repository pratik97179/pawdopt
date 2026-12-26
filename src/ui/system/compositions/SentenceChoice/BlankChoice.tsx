import type { CSSProperties } from "react";
import type { Mat } from "../../foundations/tokens/tokens";
import { tintOf } from "../../primitives/Action/Action";
import action from "../../primitives/Action/Action.module.css";
import { Placeholder } from "../../primitives/Placeholder/Placeholder";
import { Sticker } from "../../primitives/Sticker/Sticker";
import type { StickerName } from "../../primitives/Sticker/names";
import styles from "./SentenceChoice.module.css";

/**
 * A `SentenceChoice` whose word is still to come.
 * @param sticker doodle on it
 * @param tint colour of the sticker
 * @param width length of the word to come
 */
export function BlankChoice({
  sticker,
  tint,
  width,
}: Readonly<{ sticker: StickerName; tint: Mat; width: string }>) {
  return (
    <span className={styles.slot}>
      <span className={`${action.action} ${styles.word}`} data-tint={tint} style={tintOf(tint) as CSSProperties}>
        <span className={styles.doodle}>
          <Sticker name={sticker} size={56} />
        </span>
        <Placeholder width={width} />
      </span>
    </span>
  );
}
