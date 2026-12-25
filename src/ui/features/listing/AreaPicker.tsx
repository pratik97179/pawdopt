"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useState } from "react";
import type { AreaPoint } from "@/application/ports/AreaRepository";
import { usePlaceSearch } from "@/ui/features/location/usePlaceSearch";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { Action } from "@/ui/system/primitives/Action/Action";
import { SuggestInput } from "./SuggestInput";
import { useAreaMap, type AreaLookup } from "./useAreaMap";
import styles from "./AreaPicker.module.css";

const NOTES: Readonly<Record<AreaLookup, string>> = {
  ready: "The pin marks your area.",
  looking: "Finding the area…",
  nameless: "There’s no named area here. Move closer to a town.",
  failed: "Can’t reach the map right now. Check your connection.",
};

/**
 * Picks where the member lives: by typing, by moving the map under the pin,
 * or from their device's location. The search sits outside the map, so moving
 * the map never moves it.
 * @param area the area chosen so far
 * @param onAreaChange called with the area under the pin, or null while unknown
 */
export function AreaPicker({
  area,
  onAreaChange,
}: Readonly<{
  area: AreaPoint | null;
  onAreaChange: (area: AreaPoint | null) => void;
}>) {
  /** What is being typed; null shows the chosen area instead. */
  const [typed, setTyped] = useState<string | null>(null);
  const [located, setLocated] = useState("");
  const { box, lookup, moveTo } = useAreaMap(area, onAreaChange);
  const query = typed?.trim() ?? "";
  const { results, answered, failed } = usePlaceSearch(query);

  const locate = () => {
    setLocated("Finding you…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocated("");
        setTyped(null);
        moveTo({ lat: coords.latitude, lng: coords.longitude });
      },
      () => setLocated("We couldn’t get your location. Search instead."),
    );
  };

  const note = () => {
    if (query && failed) return "Search isn’t working right now. Try again.";
    if (query && answered === query && !results.length) {
      return `No place called “${query}”. Try a nearby area.`;
    }
    if (!area && lookup === "ready") return "Search, or move the map to your area.";
    return located || NOTES[lookup];
  };

  return (
    <div className={styles.picker}>
      <div className={styles.search}>
        <Icon name="search" size={24} />
        <SuggestInput
          className={styles.input}
          aria-label="Type your area or city"
          placeholder="Type your area"
          listLabel="Places"
          value={typed ?? area?.name ?? ""}
          suggestions={
            query
              ? results.map(({ name, context }) => ({
                  key: `${name}|${context}`,
                  label: name,
                  hint: context,
                }))
              : []
          }
          onFocus={(event) => event.currentTarget.select()}
          onText={(text) => {
            setLocated("");
            setTyped(text);
          }}
          onPick={({ key }) => {
            const place = results.find((one) => `${one.name}|${one.context}` === key);
            setTyped(null);
            if (place) moveTo(place, place.name);
          }}
        />
      </div>
      <div className={styles.notes}>
        <Action emphasis="secondary" size="small" onClick={locate}>
          Use my location
        </Action>
        <p role="status">{note()}</p>
      </div>
      <div className={styles.frame}>
        <div ref={box} className={styles.map} />
        <svg className={styles.pin} viewBox="0 0 40 52" aria-hidden="true">
          <path d="M20 51C14 41 2 32 2 19.5a18 18 0 0 1 36 0C38 32 26 41 20 51Z" />
          <circle cx="20" cy="19.5" r="6.5" />
        </svg>
      </div>
    </div>
  );
}
