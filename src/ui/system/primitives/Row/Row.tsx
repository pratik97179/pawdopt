import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { spaceVar, type Spacing } from "../../foundations/tokens/vars";
import type { StackElement } from "../Stack/Stack";
import styles from "./Row.module.css";

type RowProps = Omit<HTMLAttributes<HTMLElement>, "style" | "color"> &
  Readonly<{
    as?: StackElement;
    gap?: Spacing;
    align?: "start" | "center" | "end" | "baseline" | "stretch";
    justify?: "start" | "center" | "end" | "between";
    wrap?: boolean;
    children: ReactNode;
  }>;

/**
 * Children in a line with one gap between them.
 * @param as element to render, from a closed set
 * @param gap space between children; an alias or a primitive step
 * @param align cross-axis placement; centred by default
 * @param justify main-axis placement; packed at the start by default
 * @param wrap lets children flow onto more lines
 * @param className for placement by the parent only
 */
export function Row({
  as: Element = "div",
  gap = "group",
  align = "center",
  justify = "start",
  wrap = false,
  className,
  children,
  ...rest
}: RowProps) {
  return (
    <Element
      {...rest}
      className={className ? `${styles.row} ${className}` : styles.row}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap || undefined}
      style={{ "--row-gap": spaceVar(gap) } as CSSProperties}
    >
      {children}
    </Element>
  );
}
