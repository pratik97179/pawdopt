import type { CSSProperties } from "react";
import type { Round } from "../../foundations/tokens/tokens";
import styles from "./Placeholder.module.css";

type PlaceholderProps = Readonly<{
  width?: string;
  height?: string;
  round?: Round | "circle";
}>;

/**
 * Shimmering stand-in for content that is still loading. Hidden from
 * assistive tech; the loading region reports `aria-busy` instead.
 * @param width CSS width; the full line by default
 * @param height CSS height; one line of body text by default
 * @param round corner token, or circle for avatars
 */
export function Placeholder({
  width = "100%",
  height = "1rem",
  round = "control",
}: PlaceholderProps) {
  const style = {
    width,
    height,
    "--placeholder-round":
      round === "circle" ? "50%" : `var(--round-${round})`,
  } as CSSProperties;

  return <span aria-hidden="true" className={styles.placeholder} style={style} />;
}
