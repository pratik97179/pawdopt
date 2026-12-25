import Image from "next/image";
import type { StickerName } from "./names";
import styles from "./Sticker.module.css";

const ART_PX = 400;

type StickerProps = Readonly<{
  name: StickerName;
  size?: number;
  alt?: string;
  sizes?: string;
}>;

/**
 * A die-cut doodle with its own paper edge, lying on whatever is under it.
 * @param name doodle to show
 * @param size width and height in px; fills its parent when omitted
 * @param alt describes the doodle; leave out when nearby text says the same
 * @param sizes rendered width hint for one that fills a parent wider than 12.5rem
 */
export function Sticker({ name, size, alt = "", sizes = "12.5rem" }: StickerProps) {
  return (
    <Image
      className={styles.sticker}
      src={`/stickers/${name}.webp`}
      alt={alt}
      width={size ?? ART_PX}
      height={size ?? ART_PX}
      sizes={size ? undefined : sizes}
      loading="eager"
      data-fill={size ? undefined : ""}
      draggable={false}
    />
  );
}
