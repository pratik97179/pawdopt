"use client";

import * as React from "react";

/** React ships the component under this name while the browser API settles. */
const Native = (
  React as unknown as {
    unstable_ViewTransition?: React.ExoticComponent<React.ViewTransitionProps>;
  }
).unstable_ViewTransition;

type Props = Readonly<{ children: React.ReactNode }>;

function Boundary({ children, ...props }: React.ViewTransitionProps) {
  return Native ? <Native {...props}>{children}</Native> : <>{children}</>;
}

/**
 * Fades a whole page in and out as routes change.
 * The timing lives in `styles/transitions.css`, as for the boundaries below.
 * @param children the page
 */
export function PageTransition({ children }: Props) {
  return (
    <Boundary default="none" enter="page-in" exit="page-out">
      {children}
    </Boundary>
  );
}

/**
 * Fades a page's loading screen in, and keeps it still while its page fades in over it.
 * @param children the loading screen
 */
export function LoadingTransition({ children }: Props) {
  return (
    <Boundary default="none" enter="page-in" exit="loading-out">
      {children}
    </Boundary>
  );
}

/**
 * Glides a list item to its new place when the list reorders, and fades it
 * when it joins or leaves. Give it the item's key.
 * @param children one list item
 */
export function ItemTransition({ children }: Props) {
  return (
    <Boundary default="none" update="item" enter="item-in" exit="item-out">
      {children}
    </Boundary>
  );
}

/**
 * Morphs an element into the one with the same name on the next page.
 * @param name shared by both ends and unique on each page; without one the
 *   element stays out of the transition
 * @param children the element
 */
export function SharedTransition({
  name,
  children,
}: Props & Readonly<{ name: string | undefined }>) {
  return (
    <Boundary name={name} default="none" share={name ? "shared" : "none"}>
      {children}
    </Boundary>
  );
}
