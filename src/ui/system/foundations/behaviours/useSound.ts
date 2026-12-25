"use client";

import { useCallback, useEffect, useRef, type TransitionEvent } from "react";

/**
 * Plays a short sound along with a control's swing, never ahead of it. While
 * it is still sounding it is left to finish, so pointing and then clicking is
 * heard once. Browsers keep a page silent until its first click or key press;
 * a hover before that makes no sound.
 * @param src path of the sound file
 * @param volume from 0 to 1
 * @returns `onTransitionStart` for a control that tilts while pointed at, and
 *   `playOnceMoving` to call right after starting an animation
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

  const play = useCallback(() => {
    const sound = audio.current;
    if (!sound?.paused) return;
    sound.play().catch((error: unknown) => {
      const silenced =
        error instanceof DOMException &&
        (error.name === "NotAllowedError" || error.name === "AbortError");
      if (!silenced) console.warn(`Could not play ${src}`, error);
    });
  }, [src]);

  // The tilt back, once the pointer has left, is a transition too. React fills
  // in `propertyName` for transitionend only, so it is read off the native event.
  const onTransitionStart = ({ currentTarget, nativeEvent }: TransitionEvent<HTMLElement>) => {
    if (nativeEvent.propertyName === "rotate" && currentTarget.matches(":hover")) play();
  };

  // The first frame only paints the animation's starting pose.
  const playOnceMoving = useCallback(() => {
    requestAnimationFrame(() => requestAnimationFrame(play));
  }, [play]);

  return { onTransitionStart, playOnceMoving };
}
