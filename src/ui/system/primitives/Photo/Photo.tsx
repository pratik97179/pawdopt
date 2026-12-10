import Image from "next/image";
import type { CSSProperties } from "react";
import type { Round } from "../../foundations/tokens/tokens";
import styles from "./Photo.module.css";

type PhotoProps = Readonly<{
  src: string;
  alt: string;
  sizes: string;
  ratio?: `${number}/${number}`;
  round?: Round;
  priority?: boolean;
}>;

/**
 * A responsive photo that covers its frame. With `ratio` it sets its own
 * height; without, it fills its parent's box.
 * @param alt describes the photo; "" only when it repeats nearby text
 * @param sizes rendered width hints for `next/image`
 * @param ratio frame shape, such as "4/5"
 * @param round corner token; square when omitted
 * @param priority loads eagerly, for the largest image above the fold
 */
export function Photo({ src, alt, sizes, ratio, round, priority }: PhotoProps) {
  const style = {
    "--photo-ratio": ratio,
    "--photo-round": round ? `var(--round-${round})` : undefined,
  } as CSSProperties;

  return (
    <span className={styles.photo} data-framed={ratio ? "" : undefined} style={style}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} />
    </span>
  );
}
