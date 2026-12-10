"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from "react";
import { haversineKm } from "@/domain/geo/haversine";
import { CITY, type Place } from "@/domain/matching/criteria";
import { Icon } from "@/ui/design-system/icons/Icon";
import { shortDistance } from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";
import type { PlaceResult } from "./mapbox";
import { Morph } from "@/ui/system/foundations/motion/Morph";
import { presets } from "@/ui/system/foundations/motion/presets";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { RadiusSlider } from "@/ui/design-system/primitives/RadiusSlider/RadiusSlider";
import { usePlaceSearch } from "./usePlaceSearch";
import styles from "./LocationPicker.module.css";

const LIST_ID = "location-results";
const optionId = (i: number) => `location-option-${i}`;

/** What the explanation under the search bar says. */
function Explainer({ place, km }: Readonly<{ place: Place | null; km: number }>) {
  if (!place) {
    return (
      <p className={styles.text}>
        Type an area and we&rsquo;ll show the pets living around it, right
        here on this page.
      </p>
    );
  }
  return km === 0 ? (
    <p className={styles.text}>
      Showing pets in <b>{place.name}</b> only.
    </p>
  ) : (
    <p className={styles.text}>
      Showing pets within <b>{km} km</b> of <b>{place.name}</b>. Drag to look
      closer or further.
    </p>
  );
}

/**
 * The opened location card: a search bar holding the chosen area, then search
 * results while typing, else what the page shows and the radius slider.
 * @param ref the card element, for the open and close morph
 * @param place the chosen place, or null
 * @param radiusKm the chosen radius
 * @param onPlace called with the place the adopter picks
 * @param onRadius called with the radius the adopter settles on
 * @param onClear called when the adopter removes the chosen place
 */
export function LocationCard({
  ref,
  place,
  radiusKm,
  onPlace,
  onRadius,
  onClear,
}: Readonly<{
  ref: Ref<HTMLDivElement>;
  place: Place | null;
  radiusKm: number;
  onPlace: (place: Place) => void;
  onRadius: (km: number) => void;
  onClear: () => void;
}>) {
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const [dragKm, setDragKm] = useState<number | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const chosen = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const motion = useMotionScope();

  const query = text.trim();
  const search = usePlaceSearch(text, place ?? CITY);
  const results = search.results;
  const mode = query ? "list" : place ? "slider" : "text";
  const lastMode = useRef(mode);
  const km = dragKm ?? radiusKm;
  const current = Math.min(active, Math.max(0, results.length - 1));

  useLayoutEffect(() => {
    if (lastMode.current === mode) return;
    lastMode.current = mode;
    const rows = body.current?.firstElementChild?.children ?? [];
    void motion.stagger([...rows], presets.rise, { step: "tight" });
  }, [mode, motion]);

  const placeName = place?.name;
  const shownName = useRef(placeName);
  useLayoutEffect(() => {
    if (placeName !== shownName.current && chosen.current) motion.play(chosen.current, presets.pop);
    shownName.current = placeName;
  }, [placeName, motion]);

  const pick = async ({ name, lat, lng }: PlaceResult) => {
    await motion.stagger([...body.current!.querySelectorAll("li")], presets.sink, { step: "tight" });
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
      void pick(results[current]);
    } else {
      return;
    }
    event.preventDefault();
  };

  const listing = mode === "list" && results.length > 0;

  return (
    <div ref={ref} className={styles.card} role="dialog" aria-label="Your location">
      <div className={styles.bar}>
        <Icon name="pin" size={18} />
        <input
          ref={input}
          className={styles.input}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search an area"
          aria-label="Search an area"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={LIST_ID}
          aria-expanded={listing}
          aria-activedescendant={listing ? optionId(current) : undefined}
          autoComplete="off"
          spellCheck={false}
        />
        {place ? (
          <span ref={chosen} className={styles.chosen}>
            <span className={styles.chosenName} aria-label={`Chosen area: ${place.name}`}>
              {place.name}
            </span>
            <button
              type="button"
              className={styles.clear}
              aria-label={`Clear ${place.name}`}
              onClick={clear}
            >
              <Icon name="x" size={14} />
            </button>
          </span>
        ) : null}
      </div>
      <Morph on={mode}>
        <div ref={body} className={styles.body}>
          {mode === "list" ? (
            listing ? (
              <ul id={LIST_ID} className={styles.list} role="listbox" aria-label="Areas">
                {results.map((result, i) => (
                  <li
                    key={`${result.name}|${result.context}`}
                    id={optionId(i)}
                    className={styles.row}
                    role="option"
                    aria-selected={i === current}
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => void pick(result)}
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
            ) : search.answered === query ? (
              <div>
                <p className={styles.none} role="status">
                  {search.failed
                    ? "Can’t reach the map right now. Try again in a moment."
                    : `No place called “${query}”.`}
                </p>
              </div>
            ) : (
              <div />
            )
          ) : (
            <div className={styles.inner}>
              <Explainer place={place} km={km} />
              {place ? (
                <RadiusSlider
                  value={km}
                  onInput={setDragKm}
                  onCommit={(next) => {
                    setDragKm(null);
                    if (next !== radiusKm) onRadius(next);
                  }}
                />
              ) : null}
            </div>
          )}
        </div>
      </Morph>
    </div>
  );
}
