import type { ReactNode } from "react";
import styles from "./PageGrid.module.css";

export type GridLayout = "5/7" | "7/5" | "4/8";

/**
 * Centered 12-column grid with the shared gutter and edge padding.
 * @param layout Splits two children into named column spans from bp-medium; stacked below.
 * @param as Element to render.
 */
export function PageGrid({
  layout,
  as: Tag = "div",
  children,
}: Readonly<{
  layout?: GridLayout;
  as?: "div" | "section";
  children: ReactNode;
}>) {
  return (
    <Tag className={styles.grid} data-layout={layout}>
      {children}
    </Tag>
  );
}
