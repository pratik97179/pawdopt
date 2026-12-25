"use client";

import { useRef, useState, type KeyboardEvent, type Ref } from "react";
import { haversineKm } from "@/domain/geo/haversine";
import { CITY, type Place } from "@/domain/matching/criteria";
import { radiusRange } from "@/ui/features/browse/radiusRange";
import { shortDistance } from "@/ui/pets/MatchDeck/deckCard.utils";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { TapeMeasure } from "@/ui/system/primitives/TapeMeasure/TapeMeasure";
import type { PlaceResult } from "./mapbox";
import { StreetMap } from "./StreetMap";
import { usePlaceSearch } from "./usePlaceSearch";
import styles from "./LocationCard.module.css";

const TAPE_MARKS = [5, 10, 15, 20, 25, 30] as const;
const LIST_ID = "location-results";
const optionId = (i: number) => `location-option-${i}`;

/** What the map shows, in words. */
function Explainer({ place, km }: Readonly<{ place: Place | null; km: number }>) {
  if (!place) {
    return (
      <p className={styles.text}>
        Search an area and we&rsquo;ll show the pets living around it.
      </p>
    );
  }
  const name = <b aria-label={`Chosen area: ${place.name}`}>{place.name}</b>;
  return km === 0 ? (
    <p className={styles.text}>Only in {name}</p>
  ) : (
    <p className={styles.text}>
      Within <b>{km} km</b> of {name}
    </p>
  );
}

/**
 * The opened location map: a slip for searching an area taped over a drawn
 * town, results stuck below it while typing, and a tape measure for how far
 * to look.
 * @param ref the card element, for the open and close morph
 * @param place the chosen place, or null
 * @param radiusKm the chosen radius
 * @param onPlace called with the place the adopter picks
 * @param onRadius called with the radius the adopter settles on
 * @param onClear called when the adopter removes the chosen place
 * @param onDone called when the adopter folds the map away
 */
export function LocationCard({
  ref,
  place,
  radiusKm,
  onPlace,
  onRadius,
  onClear,
  onDone,
}: Readonly<{
  ref: Ref<HTMLDivElement>;
  place: Place | null;
  radiusKm: number;
  onPlace: (place: Place) => void;
  onRadius: (km: number) => void;
  onClear: () => void;
  onDone: () => void;
}>) {
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const [dragKm, setDragKm] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const query = text.trim();
  const search = usePlaceSearch(text, place ?? CITY);
  const results = search.results;
  const km = dragKm ?? radiusKm;
  const current = Math.min(active, Math.max(0, results.length - 1));

  const pick = ({ name, lat, lng }: PlaceResult) => {
    setText("");
    setActive(0);
    onPlace({ name, lat, lng });
  };

  const clear = () => {
    onClear();
    input.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && results.length) {
      setActive(Math.min(current + 1, results.length - 1));
    } else if (event.key === "ArrowUp" && results.length) {
      setActive(Math.max(current - 1, 0));
    } else if (event.key === "Enter" && results[current]) {
      pick(results[current]);
    } else {
      return;
    }
    event.preventDefault();
  };

  const listing = query !== "" && results.length > 0;

  return (
    <div ref={ref} className={styles.card} role="dialog" aria-label="Your location">
      <div className={styles.find}>
        <div className={styles.slip}>
          <Sticker name="place" size={30} />
          <input
            ref={input}
            className={styles.input}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={place?.name ?? "Search an area"}
            data-chosen={place ? "" : undefined}
            aria-label="Search an area"
            role="combobox"
            aria-autocomplete="list"
            aria-controls={LIST_ID}
            aria-expanded={listing}
            aria-activedescendant={listing ? optionId(current) : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          {place && !query ? (
            <button
              type="button"
              className={styles.clear}
              aria-label={`Clear ${place.name}`}
              onClick={clear}
            >
              <Icon name="x" size={18} />
            </button>
          ) : null}
        </div>
        {listing ? (
          <ul id={LIST_ID} className={styles.list} role="listbox" aria-label="Areas">
            {results.map((result, i) => (
              <li
                key={`${result.name}|${result.context}`}
                id={optionId(i)}
                className={styles.row}
                role="option"
                aria-selected={i === current}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => pick(result)}
              >
                <span>
                  {result.name}
                  {result.context ? (
                    <em className={styles.where}>, {result.context}</em>
                  ) : null}
                </span>
                {place ? <small>{shortDistance(haversineKm(place, result))}</small> : null}
              </li>
            ))}
          </ul>
        ) : query && search.answered === query ? (
          <p className={styles.none} role="status">
            {search.failed
              ? "Can’t reach the map right now. Try again in a moment."
              : `No place called “${query}”.`}
          </p>
        ) : null}
      </div>
      <div className={styles.town}>
        <StreetMap km={place ? km : null} />
      </div>
      <div className={styles.far}>
        <Explainer place={place} km={km} />
        {place ? (
          <TapeMeasure
            label={radiusRange.label}
            max={radiusRange.max}
            marks={TAPE_MARKS}
            format={radiusRange.format}
            value={km}
            onValueChange={setDragKm}
            onValueCommit={(next) => {
              setDragKm(null);
              if (next !== radiusKm) onRadius(next);
            }}
          />
        ) : null}
      </div>
      <div className={styles.done}>
        <Action emphasis="hero" size="small" onClick={onDone}>
          Done
        </Action>
      </div>
    </div>
  );
}
