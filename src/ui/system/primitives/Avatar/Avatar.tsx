import Image from "next/image";
import { tagFor, type TagShape } from "./tag";
import styles from "./Avatar.module.css";

type AvatarProps = Readonly<{
  name: string;
  src?: string;
  size?: "regular" | "large";
  "aria-hidden"?: true;
}>;

const SHAPES: Record<TagShape, { d: string; ring: number; letter: number }> = {
  bone: {
    d: "M14 21.5H34A6.6 6.6 0 1 1 42 29.5A6.6 6.6 0 1 1 34 37.5H14A6.6 6.6 0 1 1 6 29.5A6.6 6.6 0 1 1 14 21.5Z",
    ring: 17,
    letter: 30,
  },
  heart: {
    d: "M24 45C10 36 4 30 4 21.5A10.5 10.5 0 0 1 24 16.5A10.5 10.5 0 0 1 44 21.5C44 30 38 36 24 45Z",
    ring: 12,
    letter: 28,
  },
  house: {
    d: "M21.6 10.6L6.6 22.4A4 4 0 0 0 5 25.6V40A5 5 0 0 0 10 45H38A5 5 0 0 0 43 40V25.6A4 4 0 0 0 41.4 22.4L26.4 10.6A4 4 0 0 0 21.6 10.6Z",
    ring: 7,
    letter: 31,
  },
};

/**
 * A person as the name tag on a pet's collar: a bone, heart or house with
 * their initial engraved, hanging from its ring and swinging when it arrives
 * or is pointed at. The name picks the shape and colour, so it stays theirs.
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

  const { initial, shape, tone } = tagFor(name);
  const { d, ring, letter } = SHAPES[shape];
  return (
    <span className={styles.avatar} data-size={size} aria-hidden={hidden}>
      <svg
        viewBox="0 0 48 48"
        role="img"
        aria-label={name}
        className={styles.tag}
        data-tone={tone}
      >
        <circle cx="24" cy={ring - 3} r="4" className={styles.ring} />
        <path d={d} className={styles.plate} />
        <path d={d} className={styles.rim} />
        <text x="24" y={letter} className={styles.initial}>
          {initial}
        </text>
      </svg>
    </span>
  );
}
