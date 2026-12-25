import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { spaceVar, type Spacing } from "../../foundations/tokens/vars";
import styles from "./Stack.module.css";

export type StackElement =
  | "div"
  | "section"
  | "article"
  | "aside"
  | "header"
  | "footer"
  | "main"
  | "nav"
  | "fieldset"
  | "ul"
  | "ol"
  | "li";

type StackProps = Omit<HTMLAttributes<HTMLElement>, "style" | "color"> &
  Readonly<{
    as?: StackElement;
    gap?: Spacing;
    align?: "start" | "center" | "end" | "stretch";
    children: ReactNode;
  }>;

/**
 * Children in a column with one gap between them. Spacing between siblings
 * comes from here, never from the children's margins.
 * @param as element to render, from a closed set
 * @param gap space between children; an alias or a primitive step
 * @param align cross-axis placement; children stretch by default
 * @param className for placement by the parent only
 */
export function Stack({
  as: Element = "div",
  gap = "group",
  align = "stretch",
  className,
  children,
  ...rest
}: StackProps) {
  return (
    <Element
      {...rest}
      className={className ? `${styles.stack} ${className}` : styles.stack}
      data-align={align}
      style={{ "--stack-gap": spaceVar(gap) } as CSSProperties}
    >
      {children}
    </Element>
  );
}
