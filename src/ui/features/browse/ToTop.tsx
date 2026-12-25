"use client";

import { useEffect, useState } from "react";
import { isCalm } from "@/ui/system/foundations/motion/calm";
import { IconAction } from "@/ui/system/primitives/IconAction/IconAction";
import styles from "./ToTop.module.css";

/**
 * A sticker that floats over a long list and takes it back to the top. It shows once the page
 * has moved by a screen.
 * @param focusId element that takes focus at the top, as the sticker leaves
 */
export function ToTop({ focusId }: Readonly<{ focusId: string }>) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => setShown(scrollY > innerHeight);
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);

  const goUp = () => {
    document.getElementById(focusId)?.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: isCalm() ? "auto" : "smooth" });
  };

  return (
    <div className={styles.spot} data-shown={shown || undefined}>
      <IconAction
        icon="arrow-up"
        label="Back to top"
        size="large"
        emphasis="raised"
        tint="butter"
        onClick={goUp}
      />
    </div>
  );
}
