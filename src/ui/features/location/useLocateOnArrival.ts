"use client";

import { useEffect, useRef, useState } from "react";
import type { Place } from "@/domain/matching/criteria";
import { nameArea } from "./mapbox";

const FALLBACK_NAME = "Your location";

/**
 * Asks for the adopter's position once, when no place is chosen yet, and
 * names it with Mapbox.
 * @param skip true when a place is already chosen
 * @param onFound receives the named place
 * @returns whether the position is still being looked up
 */
export function useLocateOnArrival(
  skip: boolean,
  onFound: (place: Place) => void,
): boolean {
  const [locating, setLocating] = useState(false);
  const found = useRef(onFound);
  const asked = useRef(false);

  useEffect(() => {
    found.current = onFound;
  });

  useEffect(() => {
    if (skip || asked.current || !("geolocation" in navigator)) return;
    let live = true;
    const finish = () => {
      asked.current = true;
      setLocating(false);
    };
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const point = { lat: coords.latitude, lng: coords.longitude };
        const name = await nameArea(point).catch(() => null);
        if (!live) return;
        finish();
        found.current({ name: name ?? FALLBACK_NAME, ...point });
      },
      () => live && finish(),
      { maximumAge: 10 * 60 * 1000, timeout: 10_000 },
    );
    // A place picked by hand ends the lookup, so the pill never waits on it.
    return () => {
      live = false;
      setLocating(false);
    };
  }, [skip]);

  return locating;
}
