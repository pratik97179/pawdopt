"use client";

import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Photo } from "@/ui/system/primitives/Photo/Photo";
import { IconAction } from "@/ui/system/primitives/IconAction/IconAction";
import { CATEGORIES, type MapPlace } from "./places";
import styles from "./PetMap.module.css";

/**
 * The card for a pin the viewer opened: what the place is, how far, and what
 * to do next: see a neighbourhood's pets, or get directions to a place or call it.
 * @param place the opened place
 * @param km its distance from the viewer's location
 * @param from the viewer's location name
 * @param onClose called when the viewer closes the card
 */
export function PlaceCard({
  place,
  km,
  from,
  onClose,
}: Readonly<{
  place: MapPlace;
  km: number;
  from: string;
  onClose: () => void;
}>) {
  const { pets } = place;
  const { kind } = CATEGORIES.find(({ id }) => id === place.category)!;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
  const petsHref = `/pets?${new URLSearchParams({
    sort: "nearest",
    near: place.name,
    lat: String(place.lat),
    lng: String(place.lng),
  })}`;

  return (
    <article className={styles.card} aria-live="polite">
      <span className={styles.close}>
        <IconAction icon="x" label="Close" onClick={onClose} />
      </span>
      <p className={styles.kind}>
        {kind}
        {place.area ? ` · ${place.area}` : ""}
      </p>
      <h2 className={styles.title}>{place.name}</h2>
      {place.about ? <p className={styles.about}>{place.about}</p> : null}
      <p className={styles.meta}>
        <span>
          <b>{km.toFixed(1)} km</b> from {from}
        </span>
        {pets ? (
          <span>
            <b>{pets.petCount}</b> {pets.petCount === 1 ? "pet" : "pets"} waiting
          </span>
        ) : null}
        {place.phone ? <span>{place.phone}</span> : null}
      </p>
      {pets && pets.photos.length > 0 ? (
        <div className={styles.prints}>
          {pets.photos.map((photo) => (
            <span key={photo.pathBase} className={styles.print}>
              <Photo
                src={photoVariantPath(photo.pathBase, 320)}
                alt={photo.alt}
                sizes="7rem"
                ratio="4/5"
                round="control"
              />
            </span>
          ))}
        </div>
      ) : null}
      <div className={styles.actions}>
        {pets ? (
          <Action href={petsHref} fit="fill">
            See pets near {place.name}
          </Action>
        ) : (
          <Action
            href={directions}
            target="_blank"
            rel="noreferrer"
            fit="fill"
          >
            Directions
          </Action>
        )}
        {place.phone ? (
          <Action href={`tel:${place.phone}`} emphasis="secondary" fit="fill">
            Call
          </Action>
        ) : null}
      </div>
    </article>
  );
}
