"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { Map as MapboxMap } from "mapbox-gl";
import { CITY, type Place } from "@/domain/matching/criteria";
import { warm } from "@/ui/features/map/warm";
import { isCalm } from "@/ui/system/foundations/motion/calm";

export type LensMap = Readonly<{
  lib: typeof import("mapbox-gl").default;
  map: MapboxMap;
}>;

const CLOSED_ZOOM = 12.6;
const OPEN_ZOOM = 13.1;
const MOVE_MS = 500;
const HANDLERS = [
  "dragPan",
  "scrollZoom",
  "doubleClickZoom",
  "touchZoomRotate",
  "keyboard",
] as const;

const isShown = (map: MapboxMap, layer: string) =>
  map.getLayoutProperty(layer, "visibility") !== "none";

/** Shows or hides layers of a map. */
function show(map: MapboxMap, layers: readonly string[], shown: boolean) {
  for (const layer of layers) map.setLayoutProperty(layer, "visibility", shown ? "visible" : "none");
}

/**
 * The map in the magnifying glass. It is loaded once the glass is first on screen, never where
 * the page does not show it, and only moves by hand while open. Closed, it is too small for names, so
 * they are left out.
 * @param box element the map is drawn in
 * @param place the chosen place, or null for the city
 * @param open whether the glass is open
 * @returns the loaded map, or null
 */
export function useLensMap(
  box: RefObject<HTMLDivElement | null>,
  place: Place | null,
  open: boolean,
): LensMap | null {
  const [seen, setSeen] = useState(false);
  const [mapbox, setMapbox] = useState<LensMap | null>(null);
  const { lat, lng } = place ?? CITY;
  const aim = useRef({ center: [lng, lat] as [number, number], zoom: CLOSED_ZOOM });

  const names = useRef<readonly string[]>([]);
  const opened = useRef(open);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setSeen(true);
      watch.disconnect();
    });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, [box]);

  useEffect(() => {
    if (!seen || !process.env.NEXT_PUBLIC_MAPBOX_TOKEN) return;
    let map: MapboxMap | undefined;
    let live = true;
    const grows = new ResizeObserver(() => {
      // Resizing stops any camera move under way, so the map is aimed again each time.
      map?.resize();
      map?.jumpTo(aim.current);
    });
    grows.observe(box.current!);
    void import("mapbox-gl").then(({ default: lib }) => {
      if (!live) return;
      lib.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
      const made = new lib.Map({
        container: box.current!,
        style: "mapbox://styles/mapbox/light-v11",
        ...aim.current,
        minZoom: 9,
        maxZoom: 16,
        attributionControl: false,
      });
      map = made;
      made.addControl(new lib.AttributionControl({ compact: true }), "bottom-right");
      made.on("style.load", () => {
        warm(made, "board");
        names.current = made
          .getStyle()
          .layers.filter(({ id, type }) => type === "symbol" && isShown(made, id))
          .map(({ id }) => id);
        show(made, names.current, opened.current);
      });
      setMapbox({ lib, map: made });
    });
    return () => {
      live = false;
      grows.disconnect();
      map?.remove();
      names.current = [];
      setMapbox(null);
    };
  }, [seen, box]);

  useEffect(() => {
    opened.current = open;
    if (!mapbox) return;
    const { map } = mapbox;
    for (const handler of HANDLERS) map[handler][open ? "enable" : "disable"]();
    show(map, names.current, open);
    aim.current = { center: [lng, lat], zoom: open ? OPEN_ZOOM : CLOSED_ZOOM };
    map.easeTo({ ...aim.current, duration: isCalm() ? 0 : MOVE_MS });
  }, [mapbox, open, lat, lng]);

  return mapbox;
}
