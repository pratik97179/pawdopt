import Image from "next/image";
import styles from "./Avatar.module.css";

type AvatarProps = Readonly<{
  name: string;
  src?: string;
  size?: number;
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
 * Round profile picture with an initials fallback.
 * @param name Person's name, used for alt text and initials.
 * @param src Image URL; initials show when absent.
 * @param size Diameter in px.
 */
export function Avatar({ name, src, size = 36 }: AvatarProps) {
  return (
    <span
      className={styles.avatar}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {src ? (
        <Image src={src} alt={name} fill sizes={`${size}px`} />
      ) : (
        <span role="img" aria-label={name}>
          {initialsOf(name)}
        </span>
      )}
    </span>
  );
}
