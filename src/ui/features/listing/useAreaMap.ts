"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Map as MapboxMap } from "mapbox-gl";
import type { AreaPoint } from "@/application/ports/AreaRepository";
import type { GeoPoint } from "@/domain/geo/haversine";
import { CITY } from "@/domain/matching/criteria";
import { areaAt } from "@/ui/features/location/mapbox";
import { warm } from "@/ui/features/map/warm";
import { isCalm } from "@/ui/system/foundations/motion/calm";

const ZOOM = 13;
const CAMERA_MS = 900;
const STILL_METRES = 5;

export type AreaLookup = "ready" | "looking" | "nameless" | "failed";

/**
 * A map whose middle is the chosen area: wherever it comes to rest is looked
 * up and reported. It has no edges, so any place can be reached.
 * @param from the area to open on; the city when there is none yet
 * @param onArea called with the area under the pin, or null while it is unknown
 * @returns the element to draw in, how the lookup is going, and a way to move
 */
export function useAreaMap(
  from: AreaPoint | null,
  onArea: (area: AreaPoint | null) => void,
) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MapboxMap | null>(null);
  const start = useRef<GeoPoint>(from ?? CITY);
  const report = useRef(onArea);
  const pending = useRef<AbortController | null>(null);
  /** The name to use on arrival when the move came from a search result. */
  const heading = useRef<string | null>(null);
  const [lookup, setLookup] = useState<AreaLookup>("ready");

  useEffect(() => {
    report.current = onArea;
  }, [onArea]);

  const settle = useCallback(async (point: GeoPoint) => {
    const name = heading.current;
    heading.current = null;
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setLookup("looking");
    report.current(null);
    const found = await areaAt(point, controller.signal).catch(() => undefined);
    if (controller.signal.aborted) return;
    if (!found) {
      setLookup(found === null ? "nameless" : "failed");
      return;
    }
    setLookup("ready");
    report.current(name ? { ...found, name } : found);
  }, []);

  useEffect(() => {
    let made: MapboxMap | undefined;
    let cancelled = false;
    void import("mapbox-gl").then(({ default: lib }) => {
      if (cancelled || !box.current) return;
      lib.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
      const { lng, lat } = start.current;
      const drawn = new lib.Map({
        container: box.current,
        style: "mapbox://styles/mapbox/light-v11",
        center: [lng, lat],
        zoom: ZOOM,
        attributionControl: false,
        dragRotate: false,
      });
      made = drawn;
      map.current = drawn;
      drawn.touchZoomRotate.disableRotation();
      drawn.addControl(
        new lib.NavigationControl({ showCompass: false }),
        "top-right",
      );
      drawn.addControl(
        new lib.AttributionControl({ compact: true }),
        "bottom-right",
      );
      drawn.on("style.load", () => warm(drawn));
      let rest = drawn.getCenter();
      drawn.on("moveend", () => {
        const center = drawn.getCenter();
        // Zooming and resizing also end a move, with the pin still in place.
        if (center.distanceTo(rest) < STILL_METRES && !heading.current) return;
        rest = center;
        const { lat, lng } = center.wrap();
        void settle({ lat, lng });
      });
      drawn.on("click", ({ lngLat }) => drawn.easeTo({ center: lngLat }));
    });
    return () => {
      cancelled = true;
      pending.current?.abort();
      map.current = null;
      made?.remove();
    };
  }, [settle]);

  /** Moves the pin to a point; a name given here wins over the looked-up one. */
  const moveTo = useCallback(
    (point: GeoPoint, name?: string) => {
      heading.current = name ?? null;
      const drawn = map.current;
      if (!drawn) {
        void settle({ lat: point.lat, lng: point.lng });
        return;
      }
      const camera = { center: [point.lng, point.lat] as [number, number], zoom: ZOOM };
      if (isCalm()) drawn.jumpTo(camera);
      else drawn.flyTo({ ...camera, duration: CAMERA_MS });
    },
    [settle],
  );

  return { box, lookup, moveTo };
}
