import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { spaceVar, type Spacing } from "../../foundations/tokens/vars";
import type { StackElement } from "../Stack/Stack";
import styles from "./Grid.module.css";

type Length = `${number}rem` | `${number}ch`;

type GridProps = Omit<HTMLAttributes<HTMLElement>, "style" | "color"> &
  Readonly<{
    as?: StackElement;
    min: Length;
    gap?: Spacing;
    children: ReactNode;
  }>;

/**
 * Auto-fit columns: as many as fit at `min` wide, sharing the leftover
 * space. A single column never overflows a narrower container.
 * @param as element to render, from a closed set
 * @param min smallest column width
 * @param gap space between cells; an alias or a primitive step
 * @param className for placement by the parent only
 */
export function Grid({
  as: Element = "div",
  min,
  gap = "block",
  className,
  children,
  ...rest
}: GridProps) {
  return (
    <Element
      {...rest}
      className={className ? `${styles.grid} ${className}` : styles.grid}
      style={
        { "--grid-min": min, "--grid-gap": spaceVar(gap) } as CSSProperties
      }
    >
      {children}
    </Element>
  );
}
