import Image from "next/image";
import type { CSSProperties } from "react";
import styles from "./Pin.module.css";

export const pinTones = ["red", "ivory", "navy", "mustard", "green"] as const;

export type PinTone = (typeof pinTones)[number];

const PIN_PX = { small: 30, large: 42 } as const;

type PinProps = Readonly<{
  tone?: PinTone;
  size?: keyof typeof PIN_PX;
  shift?: number;
  out?: boolean;
}>;

/**
 * A push pin stuck through the top edge of its nearest positioned ancestor.
 * Decorative, and never takes a click meant for what it holds.
 * @param tone colour of the head
 * @param size small for cards in a grid, large for one card on its own
 * @param shift px right of the middle; negative moves left
 * @param out held away and unseen; it drops in when this turns false
 */
export function Pin({ tone = "red", size = "small", shift = 0, out = false }: PinProps) {
  return (
    <Image
      className={styles.pin}
      src={`/board/pin-${tone}.webp`}
      alt=""
      width={PIN_PX[size]}
      height={PIN_PX[size]}
      style={{ "--pin-shift": `${shift}px` } as CSSProperties}
      data-out={out || undefined}
      draggable={false}
    />
  );
}
