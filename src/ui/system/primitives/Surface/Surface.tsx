import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { Round, Shadow, Tone } from "../../foundations/tokens/tokens";
import { spaceVar, type Spacing } from "../../foundations/tokens/vars";
import type { StackElement } from "../Stack/Stack";
import styles from "./Surface.module.css";

export type SurfaceTone = Extract<
  Tone,
  | "canvas"
  | "card"
  | "well"
  | "well-deep"
  | "veil"
  | "accent-wash"
  | "positive-wash"
  | "critical-wash"
>;

type SurfaceProps = Omit<HTMLAttributes<HTMLElement>, "style" | "color"> &
  Readonly<{
    as?: StackElement;
    tone?: SurfaceTone;
    round?: Round;
    elevation?: Shadow;
    padding?: Spacing;
    children: ReactNode;
  }>;

/**
 * A filled region: background, corners, shadow and inner padding, all from
 * tokens. Text on `veil` turns inverse on its own.
 * @param as element to render, from a closed set
 * @param tone background role
 * @param round corner token; square when omitted
 * @param elevation shadow token; flat when omitted
 * @param padding inner space; none when omitted
 * @param className for placement by the parent only
 */
export function Surface({
  as: Element = "div",
  tone = "card",
  round,
  elevation,
  padding,
  className,
  children,
  ...rest
}: SurfaceProps) {
  const style = {
    "--surface-fill": `var(--color-${tone})`,
    "--surface-round": round ? `var(--round-${round})` : undefined,
    "--surface-shadow": elevation ? `var(--shadow-${elevation})` : undefined,
    "--surface-padding": padding === undefined ? undefined : spaceVar(padding),
  } as CSSProperties;

  return (
    <Element
      {...rest}
      className={className ? `${styles.surface} ${className}` : styles.surface}
      data-tone={tone}
      style={style}
    >
      {children}
    </Element>
  );
}
