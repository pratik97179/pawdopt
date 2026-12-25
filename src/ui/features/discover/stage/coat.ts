"use client";

import { useCallback, useState } from "react";
import type { Species } from "@/domain/pet/Pet";

/** Fur colours an animal is drawn in. */
const COATS = [
  "#4d4846",
  "#77726f",
  "#a9a29c",
  "#8a6346",
  "#b3936c",
  "#e0a56c",
  "#e09a58",
  "#ecc98f",
  "#f3eadc",
] as const;

type Coat = (typeof COATS)[number];

const USUAL: Readonly<Record<Species, Coat>> = { dog: "#e0a56c", cat: "#b3936c" };
const DARK: ReadonlySet<Coat> = new Set(["#4d4846", "#77726f", "#8a6346"]);
/** Colours already read, so a pet seen before is right from the start. */
const known = new Map<string, Coat>();
const SAMPLE_PX = 16;
/** Part of the photo, around its middle, where the pet most likely is. */
const MIDDLE = 0.3;

const channels = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

const nearest = (pixel: readonly number[]): Coat =>
  COATS.map((coat) => {
    const away = channels(coat).reduce((sum, c, i) => sum + (c - pixel[i]!) ** 2, 0);
    return { coat, away };
  }).reduce((a, b) => (b.away < a.away ? b : a)).coat;

/** The fur colour most of the middle of a photo is closest to. */
function coatIn(photo: HTMLImageElement): Coat | null {
  const context = new OffscreenCanvas(SAMPLE_PX, SAMPLE_PX).getContext("2d");
  if (!context) return null;
  const { naturalWidth: w, naturalHeight: h } = photo;
  const inset = (1 - MIDDLE) / 2;
  context.drawImage(
    photo,
    w * inset, h * inset, w * MIDDLE, h * MIDDLE,
    0, 0, SAMPLE_PX, SAMPLE_PX,
  );
  const { data } = context.getImageData(0, 0, SAMPLE_PX, SAMPLE_PX);
  const votes = new Map<Coat, number>();
  for (let i = 0; i < data.length; i += 4) {
    const coat = nearest([data[i]!, data[i + 1]!, data[i + 2]!]);
    votes.set(coat, (votes.get(coat) ?? 0) + 1);
  }
  return [...votes].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
}

/**
 * Fur colour for the animal drawn around a pet's photo, read from the photo once it has loaded.
 * @param species decides the colour until then
 * @param key what the photo is remembered by
 * @returns the colour, whether it is dark, and a ref and load handler for the photo
 */
export function useCoat(species: Species, key: string) {
  const [coat, setCoat] = useState<Coat>(() => known.get(key) ?? USUAL[species]);
  const read = useCallback((photo: HTMLImageElement | null) => {
    if (!photo?.complete || !photo.naturalWidth) return;
    if (new URL(photo.currentSrc || photo.src).origin !== location.origin) return;
    const seen = coatIn(photo);
    if (!seen) return;
    known.set(key, seen);
    setCoat(seen);
  }, [key]);
  return { coat, dark: DARK.has(coat), read };
}
