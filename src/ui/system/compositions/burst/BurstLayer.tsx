"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import type { useBurst } from "./useBurst";
import styles from "./Burst.module.css";

/**
 * The burst's top-layer element: a halo that blurs the page, then the
 * trigger's stand-in and the options, which sit above it in paint order.
 * @param layer `layer` from `useBurst`
 * @param children the stand-in and the panel
 */
export function BurstLayer({
  layer,
  children,
}: Readonly<{
  layer: ReturnType<typeof useBurst>["layer"];
  children: ReactNode;
}>) {
  return createPortal(
    <div {...layer.props}>
      <div ref={layer.halo} className={styles.halo} aria-hidden="true" />
      {children}
    </div>,
    document.body,
  );
}
