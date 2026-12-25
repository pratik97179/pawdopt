"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Map as MapboxMap } from "mapbox-gl";
import type { GeoPoint } from "@/domain/geo/haversine";

type Mapbox = typeof import("mapbox-gl").default;

/**
 * Places React content on the map at a point. Mapbox owns the holder's
 * position, so the content animates only itself, never the holder.
 * @param mapbox the loaded Mapbox module
 * @param map the map to pin to
 * @param at where the pin stands
 * @param anchor which part of the content sits on the point
 * @param children the pin's face
 */
export function MapPin({
  mapbox,
  map,
  at,
  anchor = "center",
  children,
}: Readonly<{
  mapbox: Mapbox;
  map: MapboxMap;
  at: GeoPoint;
  anchor?: "center" | "bottom";
  children: ReactNode;
}>) {
  const [holder] = useState(() => document.createElement("div"));
  const { lat, lng } = at;

  useEffect(() => {
    const marker = new mapbox.Marker({ element: holder, anchor })
      .setLngLat([lng, lat])
      .addTo(map);
    return () => {
      marker.remove();
    };
  }, [mapbox, map, holder, anchor, lat, lng]);

  return createPortal(children, holder);
}
