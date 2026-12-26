"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { PetArea } from "@/application/ports/PetAreaRepository";
import { haversineKm } from "@/domain/geo/haversine";
import { CITY, type Place } from "@/domain/matching/criteria";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { MapPin } from "@/ui/features/map/MapPin";
import {
  CATEGORIES,
  findLivePlaces,
  petAreaPlace,
  type MapPlace,
} from "@/ui/features/map/places";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import type { StickerName } from "@/ui/system/primitives/Sticker/names";
import styles from "./LensPins.module.css";
import type { LensMap } from "./useLensMap";

/** Vets and stores shown, nearest first; the map page has them all. */
const MOST_LIVE = 10;

const petsWaiting = ({ petCount }: PetArea) =>
  `${petCount} ${petCount === 1 ? "pet" : "pets"} waiting`;

const kindOf = (place: MapPlace) =>
  place.pets
    ? petsWaiting(place.pets)
    : CATEGORIES.find(({ id }) => id === place.category)!.kind;

function Face({ place }: Readonly<{ place: MapPlace }>) {
  const photo = place.pets?.photos[0];
  if (!photo) {
    const { sticker } = CATEGORIES.find(({ id }) => id === place.category)!;
    return (
      <span className={styles.face}>
        <Sticker name={sticker} sizes="3rem" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already stored at the size shown
    <img src={photoVariantPath(photo.pathBase, 320)} alt="" draggable={false} />
  );
}

/**
 * What stands on the open map: home, neighbourhoods with pets, and the closest vets and stores.
 * @param mapbox the loaded map
 * @param place the chosen place, or null
 * @param home doodle that stands for the adopter's home
 * @param areas neighbourhoods with pets waiting
 * @param open vets and stores are looked up only once the map is open
 * @param onPick called with the pin that was pressed
 */
export function LensPins({
  mapbox,
  place,
  home,
  areas,
  open,
  onPick,
}: Readonly<{
  mapbox: LensMap;
  place: Place | null;
  home: StickerName;
  areas: readonly PetArea[];
  open: boolean;
  onPick: (place: MapPlace) => void;
}>) {
  const [live, setLive] = useState<readonly MapPlace[]>([]);
  const { lat, lng } = place ?? CITY;

  useEffect(() => {
    if (!open) return;
    const search = new AbortController();
    findLivePlaces({ lat, lng }, search.signal).then(setLive, (error: unknown) => {
      if (!search.signal.aborted) throw error;
    });
    return () => search.abort();
  }, [open, lat, lng]);

  const places = useMemo(
    () => [
      ...[...live]
        .sort((a, b) => haversineKm({ lat, lng }, a) - haversineKm({ lat, lng }, b))
        .slice(0, MOST_LIVE),
      ...areas.map(petAreaPlace),
    ],
    [live, areas, lat, lng],
  );

  if (!open) return null;
  return (
    <>
      {places.map((one) => (
        <MapPin key={one.id} mapbox={mapbox.lib} map={mapbox.map} at={one}>
          <button
            type="button"
            className={styles.pin}
            data-kind={one.category}
            aria-label={`${one.name}, ${kindOf(one)}`}
            onClick={() => onPick(one)}
          >
            <Face place={one} />
            {one.pets && <span className={styles.count}>{one.pets.petCount}</span>}
          </button>
        </MapPin>
      ))}
      {place && (
        <MapPin mapbox={mapbox.lib} map={mapbox.map} at={place} anchor="bottom">
          <span className={styles.home} role="img" aria-label="Your home">
            <Sticker name={home} sizes="4rem" />
          </span>
        </MapPin>
      )}
    </>
  );
}

/**
 * A slip under the glass that says what the pressed pin is.
 * @param place the pressed pin
 */
export function LensNote({ place }: Readonly<{ place: MapPlace }>) {
  return (
    <div className={styles.note} role="status">
      <b>{place.name}</b>
      <span>{place.about || kindOf(place)}</span>
      <Link href="/map">Open the full map</Link>
    </div>
  );
}
