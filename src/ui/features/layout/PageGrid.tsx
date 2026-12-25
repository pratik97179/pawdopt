import type { ReactNode } from "react";
import styles from "./PageGrid.module.css";

export type GridLayout = "5/7" | "7/5" | "4/8";

/**
 * Centered 12-column grid with the shared gutter and edge padding.
 * @param layout Splits two children into named column spans from bp-medium; stacked below.
 * @param as Element to render.
 * @param fill Takes the height left in the page; the last row gets what the others leave.
 */
export function PageGrid({
  layout,
  as: Tag = "div",
  fill = false,
  children,
}: Readonly<{
  layout?: GridLayout;
  as?: "div" | "section";
  fill?: boolean;
  children: ReactNode;
}>) {
  return (
    <Tag
      className={styles.grid}
      data-layout={layout}
      data-one-screen={fill || undefined}
    >
      {children}
    </Tag>
  );
}
