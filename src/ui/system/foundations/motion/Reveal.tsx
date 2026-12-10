import { Children, cloneElement, type ReactElement, type ReactNode } from "react";
import styles from "./Reveal.module.css";

/**
 * Reveals its child as it scrolls into view. Progressive enhancement only:
 * without scroll-driven animations the child simply sits in place. Adds no
 * DOM; the reveal class joins the child's own.
 * @param preset how it enters
 * @param children a single element
 */
export function Reveal({
  preset = "rise",
  children,
}: Readonly<{ preset?: "rise" | "fadeIn"; children: ReactNode }>) {
  const child = Children.only(children) as ReactElement<{ className?: string }>;
  const className = [child.props.className, styles.reveal].filter(Boolean).join(" ");
  return cloneElement(child, { className, "data-reveal": preset } as Record<string, unknown>);
}
