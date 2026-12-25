import Image from "next/image";
import { Sticker } from "../Sticker/Sticker";
import { tagFor } from "./tag";
import styles from "./Avatar.module.css";

type AvatarProps = Readonly<{
  name: string;
  src?: string;
  size?: "regular" | "large";
  "aria-hidden"?: true;
}>;

/**
 * A person as the doodled name tag on a pet's collar, with their initial on
 * it, swinging when it arrives or is pointed at. The name picks the colour.
 * Shows their picture instead when there is one. Inside a control that
 * already names it, pass `aria-hidden`.
 * @param name used for the alt text, the initial and the tag's look
 * @param src image URL; the tag shows when absent
 * @param size regular sits in a row of text, large heads a block
 */
export function Avatar({
  name,
  src,
  size = "regular",
  "aria-hidden": hidden,
}: AvatarProps) {
  if (src) {
    return (
      <span
        className={`${styles.avatar} ${styles.photo}`}
        data-size={size}
        aria-hidden={hidden}
      >
        <Image src={src} alt={name} fill sizes="4rem" />
      </span>
    );
  }

  const { initial, sticker } = tagFor(name);
  return (
    <span
      className={styles.avatar}
      data-size={size}
      role="img"
      aria-label={name}
      aria-hidden={hidden}
    >
      <span className={styles.tag} aria-hidden="true">
        <Sticker name={sticker} sizes="4rem" />
        <span className={styles.initial}>{initial}</span>
      </span>
    </span>
  );
}
