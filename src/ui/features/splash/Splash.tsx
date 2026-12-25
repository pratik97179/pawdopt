"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Wordmark } from "@/ui/features/layout/Wordmark";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { CAST } from "./cast";
import { handoff } from "./handoff";
import { isVisiting } from "./visit";
import { warmup } from "./warmup";
import styles from "./Splash.module.css";

const MIN_MS = 1300;
const MAX_WAIT_MS = 5000;

/** True once the splash has run in this document. */
let played = false;

/**
 * The bare board painted with the first HTML, with the name on it as a sticker and pets stuck
 * round it one by one. It holds the page back until fonts and first-screen photos are ready,
 * then hands the screen to the page. It plays when a visit starts, not on every page load;
 * `visit.ts` tells the two apart.
 */
export function Splash() {
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const pets = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(played);

  useEffect(() => {
    if (played) return;
    if (isVisiting()) {
      played = true;
      setGone(true);
      return;
    }
    const [layer, board, mark, cast] = [root.current, sheet.current, title.current, pets.current];
    if (!layer || !board || !mark || !cast) return;
    let live = true;
    warmup(layer, MIN_MS, MAX_WAIT_MS)
      .then(() => {
        if (!live) return;
        const stickers = Array.from(cast.children) as HTMLElement[];
        return handoff({ root: layer, sheet: board, title: mark, stickers });
      })
      .finally(() => {
        played = true;
        if (live) setGone(true);
      });
    return () => {
      live = false;
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className={styles.root} data-splash role="status" aria-label="Loading Pawdopt">
      <noscript>
        <style>{"[data-splash]{display:none}"}</style>
      </noscript>
      <div ref={sheet} className={styles.sheet} />
      <div ref={pets} aria-hidden="true">
        {CAST.map(({ name, turn, wide, narrow }, i) => (
          <div
            key={name}
            className={styles.sticker}
            style={
              {
                "--i": i,
                "--turn": `${turn}deg`,
                "--wide-x": `${wide[0]}vw`,
                "--wide-y": `${wide[1]}vh`,
                "--wide-size": `${wide[2]}rem`,
                "--narrow-x": `${narrow[0]}vw`,
                "--narrow-y": `${narrow[1]}vh`,
                "--narrow-size": `${narrow[2]}rem`,
              } as CSSProperties
            }
          >
            <Sticker name={name} />
          </div>
        ))}
      </div>
      <div className={styles.center} aria-hidden="true">
        <div ref={title} className={styles.title}>
          <Wordmark />
        </div>
      </div>
    </div>
  );
}
