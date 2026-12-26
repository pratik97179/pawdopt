import styles from "./FeltPiece.module.css";

/** Clear edge around every felt drawing, in the units it was drawn in. */
const EDGE = 22;
const at = (n: number) => `calc(${n} * var(--f))`;

/**
 * One piece of the felt animal, tinted with its fur, with whatever keeps its own colour laid on top.
 * Lengths are in units of the frame, `--f`.
 * @param name the drawing in `public/felt`
 * @param top whether it has a second layer that is never tinted
 * @param pale left white, as a cat's paws are
 */
export function FeltPiece({
  name,
  x,
  y,
  width,
  height,
  top = false,
  pale = false,
  className,
}: Readonly<{
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  top?: boolean;
  pale?: boolean;
  className?: string;
}>) {
  const fur = `url("/felt/${name}.webp")`;
  return (
    <span
      className={[styles.piece, className].filter(Boolean).join(" ")}
      aria-hidden="true"
      style={{
        left: at(x - EDGE),
        top: at(y - EDGE),
        width: at(width + 2 * EDGE),
        height: at(height + 2 * EDGE),
      }}
    >
      <span
        className={styles.fur}
        data-pale={pale || undefined}
        style={{ backgroundImage: fur, maskImage: fur }}
      />
      {top && (
        <span className={styles.top} style={{ backgroundImage: `url("/felt/${name}-top.webp")` }} />
      )}
    </span>
  );
}
