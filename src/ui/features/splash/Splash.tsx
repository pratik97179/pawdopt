"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DeckCard } from "@/ui/pets/MatchDeck/DeckCard";
import { handoff } from "./handoff";
import { SPLASH_PETS } from "./splashPets";
import { isVisiting } from "./visit";
import { warmup } from "./warmup";
import styles from "./Splash.module.css";

const MIN_MS = 1300;
const MAX_WAIT_MS = 5000;
const WORD = "pawdopt";

/** Where each print lands round the wordmark, from the screen's centre. */
const SPOTS = [
  { x: "-34vw", y: "-24vh", turn: "-8deg" },
  { x: "-5vw", y: "-33vh", turn: "5deg" },
  { x: "31vw", y: "-22vh", turn: "10deg" },
  { x: "35vw", y: "20vh", turn: "-6deg" },
  { x: "4vw", y: "32vh", turn: "7deg" },
  { x: "-31vw", y: "21vh", turn: "-11deg" },
] as const;

/** True once the splash has run in this document. */
let played = false;

/**
 * Accent sheet painted with the first HTML, with dog prints dropped round the
 * wordmark. It holds the page back until fonts and first-screen photos are
 * ready, then hands the screen to the page. It plays when a visit starts, not
 * on every page load; `visit.ts` tells the two apart.
 */
export function Splash() {
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const tagline = useRef<HTMLParagraphElement>(null);
  const pile = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(played);

  useEffect(() => {
    if (played) return;
    if (isVisiting()) {
      played = true;
      setGone(true);
      return;
    }
    const parts = [root.current, sheet.current, word.current, tagline.current, pile.current, shade.current];
    if (parts.some((el) => !el)) return;
    const [layer, background, mark, line, prints, edge] = parts as HTMLElement[];
    let live = true;
    warmup(layer, MIN_MS, MAX_WAIT_MS)
      .then(() => {
        if (live) return handoff({ root: layer, sheet: background, word: mark, tagline: line, pile: prints, shade: edge });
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
      <div className={styles.center}>
        <p ref={word} className={styles.word} aria-hidden="true">
          {Array.from(WORD, (letter, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {letter}
            </span>
          ))}
        </p>
        <p ref={tagline} className={styles.tagline}>
          fetching good dogs
        </p>
      </div>
      <div ref={pile} className={styles.pile} aria-hidden="true" inert>
        <div className={styles.prints}>
          {SPLASH_PETS.map((pet, i) => {
            const spot = SPOTS[i % SPOTS.length]!;
            return (
              <div
                key={pet.id}
                className={styles.print}
                style={{ "--x": spot.x, "--y": spot.y, "--turn": spot.turn, "--i": i } as CSSProperties}
              >
                <DeckCard pet={pet} position={0} index={i} total={SPLASH_PETS.length} />
              </div>
            );
          })}
        </div>
      </div>
      <div ref={shade} className={styles.shadeClip} aria-hidden="true">
        <div className={styles.shadeBlur}>
          <div className={styles.shade} />
        </div>
      </div>
    </div>
  );
}
