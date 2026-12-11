"use client";

import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Photo } from "@/ui/system/primitives/Photo/Photo";
import { IconAction } from "@/ui/system/primitives/IconAction/IconAction";
import { CATEGORIES, type MapPlace } from "./places";
import styles from "./PetMap.module.css";

/** The line under a place's name: why it is not listing pets, when it is not. */
function note(place: MapPlace): string | null {
  if (place.shelter && !place.shelter.verified) {
    return "Not verified yet. Its pets will show once it is.";
  }
  if (!place.shelter && place.category === "shelters") {
    return "Not on Pawdopt yet, so its pets aren’t listed here.";
  }
  return null;
}

/**
 * The card for a pin the viewer opened: what the place is, how far, and what
 * to do next — see a shelter's pets, get directions, or call.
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
  const { shelter } = place;
  const kind = shelter
    ? "Shelter"
    : place.category === "shelters"
      ? "Animal shelter"
      : CATEGORIES.find(({ id }) => id === place.category)!.kind;
  const listing = shelter?.verified && shelter.petCount > 0;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
  const petsHref = `/pets?${new URLSearchParams({
    sort: "nearest",
    near: place.name,
    lat: String(place.lat),
    lng: String(place.lng),
  })}`;
  const why = note(place);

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
        {listing ? (
          <span>
            <b>{shelter.petCount}</b> pets waiting
          </span>
        ) : null}
        {place.phone ? <span>{place.phone}</span> : null}
      </p>
      {why ? <p className={styles.note}>{why}</p> : null}
      {shelter && shelter.photos.length > 0 ? (
        <div className={styles.prints}>
          {shelter.photos.map((photo) => (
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
      {shelter && !shelter.verified ? null : (
        <div className={styles.actions}>
          {listing ? (
            <Action href={petsHref} fit="fill">
              See their {shelter.petCount} pets
            </Action>
          ) : null}
          <Action
            href={directions}
            target="_blank"
            rel="noreferrer"
            emphasis={listing ? "secondary" : "primary"}
            fit="fill"
          >
            Directions
          </Action>
          {place.phone ? (
            <Action href={`tel:${place.phone}`} emphasis="secondary" fit="fill">
              Call
            </Action>
          ) : null}
        </div>
      )}
    </article>
  );
}
