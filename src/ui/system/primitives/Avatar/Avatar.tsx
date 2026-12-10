import Image from "next/image";
import styles from "./Avatar.module.css";

type AvatarProps = Readonly<{
  name: string;
  src?: string;
  size?: "regular" | "large";
  "aria-hidden"?: true;
}>;

/** Up to two initials from a display name. */
export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

/**
 * Round picture of a person or organisation, with initials when there is
 * no image. Inside a control that already names it, pass `aria-hidden`.
 * @param name used for the alt text and the initials
 * @param src image URL; initials show when absent
 * @param size regular sits in a row of text, large heads a block
 */
export function Avatar({
  name,
  src,
  size = "regular",
  "aria-hidden": hidden,
}: AvatarProps) {
  return (
    <span className={styles.avatar} data-size={size} aria-hidden={hidden}>
      {src ? (
        <Image src={src} alt={name} fill sizes="4rem" />
      ) : (
        <span role="img" aria-label={name}>
          {initialsOf(name)}
        </span>
      )}
    </span>
  );
}
