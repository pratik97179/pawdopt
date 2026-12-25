"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PetArea } from "@/application/ports/PetAreaRepository";
import type { Place } from "@/domain/matching/criteria";
import { useDismiss } from "@/ui/system/foundations/behaviours/useDismiss";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import type { StickerName } from "@/ui/system/primitives/Sticker/names";
import type { MapPlace } from "@/ui/features/map/places";
import { Doodle } from "./Doodle";
import { LensNote, LensPins } from "./LensPins";
import styles from "./MapLens.module.css";
import { useLensMap } from "./useLensMap";

/**
 * A magnifying glass over the map around the adopter's place. Pressing it grows the glass over
 * the answers, where the map can be moved to see home, pets, vets and pet stores nearby.
 * @param place the chosen place, or null when the whole city is searched
 * @param home doodle that stands for the adopter's home
 * @param areas neighbourhoods with pets waiting
 */
export function MapLens({
  place,
  home,
  areas,
}: Readonly<{ place: Place | null; home: StickerName; areas: readonly PetArea[] }>) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<MapPlace | null>(null);
  const lens = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const look = useRef<HTMLButtonElement>(null);
  const shut = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);
  const mapbox = useLensMap(glass, place, open);

  const close = () => {
    setOpen(false);
    setPicked(null);
  };
  useDismiss(open, { on: ["escape", "outside"], inside: [lens], onDismiss: close });

  useLayoutEffect(() => {
    if (open) shut.current?.focus({ preventScroll: true });
    else if (opened.current) look.current?.focus({ preventScroll: true });
    opened.current = open;
  }, [open]);

  useEffect(() => setPicked(null), [place]);

  return (
    <div ref={lens} className={styles.lens} data-lens={open ? "open" : "closed"}>
      <span className={styles.handle}>
        <span className={styles.grip}>
          <Doodle width={56} height={26} y={-13}>
            <g strokeWidth="4">
              <path className={styles.neck} d="M-4 6L9 6L9 20L-4 20Z" />
              <path className={styles.wood} d="M9 3C24 1 40 1 48 4C57 7 57 19 48 22C40 25 24 25 9 23Z" />
              <path className={styles.gleam} strokeWidth="3.5" d="M17 8C25 7 32 7 38 8" />
            </g>
          </Doodle>
        </span>
      </span>
      <div className={styles.glass}>
        <div ref={glass} className={styles.map} inert={!open} />
      </div>
      {mapbox && (
        <LensPins
          mapbox={mapbox}
          place={place}
          home={home}
          areas={areas}
          open={open}
          onPick={setPicked}
        />
      )}
      {!open && place && (
        <span className={styles.here}>
          <Sticker name="place" sizes="3rem" />
        </span>
      )}
      {open ? (
        <button ref={shut} type="button" className={styles.shut} aria-label="Close the map" onClick={close}>
          <Sticker name="no" sizes="5rem" />
        </button>
      ) : (
        <button
          ref={look}
          type="button"
          className={styles.look}
          aria-label={`Look at the map around ${place?.name ?? "the city"}`}
          onClick={() => setOpen(true)}
        />
      )}
      {open && picked && <LensNote place={picked} />}
    </div>
  );
}
