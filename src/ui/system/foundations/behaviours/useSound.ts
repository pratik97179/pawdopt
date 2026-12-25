"use client";

import { useEffect, useRef, type PointerEvent } from "react";

/**
 * Plays a short sound when a control is pointed at with a mouse or clicked.
 * While it is still sounding it is left to finish, so pointing and then
 * clicking is heard once. Browsers keep a page silent until its first click
 * or key press; a hover before that makes no sound.
 * @param src path of the sound file
 * @param volume from 0 to 1
 * @returns the hover handler for the control, and `play` for its click
 */
export function useSound(src: string, volume = 0.5) {
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const sound = new Audio(src);
    sound.preload = "auto";
    sound.volume = volume;
    audio.current = sound;
    return () => {
      sound.pause();
      audio.current = null;
    };
  }, [src, volume]);

  const play = () => {
    const sound = audio.current;
    if (!sound?.paused) return;
    sound.play().catch((error: unknown) => {
      const silenced =
        error instanceof DOMException &&
        (error.name === "NotAllowedError" || error.name === "AbortError");
      if (!silenced) console.warn(`Could not play ${src}`, error);
    });
  };

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "mouse") play();
  };

  return { play, onPointerEnter };
}
