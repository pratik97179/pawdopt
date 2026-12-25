"use client";

import Image from "next/image";
import { useId, useRef, useState, type ChangeEvent } from "react";
import {
  BREED_MAX_LENGTH,
  MAX_LISTING_PHOTOS,
  PET_NAME_MAX_LENGTH,
} from "@/domain/pet/listingLimits";
import { toast } from "@/ui/system/compositions/Toaster/toast";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { Action } from "@/ui/system/primitives/Action/Action";
import ask from "./ask.module.css";
import { suggestBreeds } from "./breeds";
import type { Draft, DraftErrors } from "./listingDraft";
import { petPhoto, type DraftPhoto } from "./petPhoto";
import { SuggestInput } from "./SuggestInput";
import styles from "./PetPrint.module.css";

export const MIXED_BREED = "Mixed";

/**
 * The listing's photo print, filled in the way people will see it: photos on
 * top, the name and breed written under them.
 * @param draft the listing so far
 * @param errors messages for photos, name and breed
 * @param onEdit called with the answers that changed
 */
export function PetPrint({
  draft,
  errors,
  onEdit,
}: Readonly<{
  draft: Draft;
  errors: DraftErrors;
  onEdit: (patch: Partial<Draft>) => void;
}>) {
  const id = useId();
  const files = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const { photos, name, breed, species } = draft;
  const [cover, ...others] = photos;

  const add = async (event: ChangeEvent<HTMLInputElement>) => {
    const field = event.currentTarget;
    const chosen = [...(field.files ?? [])];
    // Cleared so that picking the same file again still counts as a change.
    field.value = "";
    const room = MAX_LISTING_PHOTOS - photos.length;
    setReading(true);
    const read = await Promise.all(chosen.slice(0, room).map(petPhoto));
    setReading(false);
    const added = read.filter((photo): photo is DraftPhoto => !!photo);
    if (added.length) onEdit({ photos: [...photos, ...added] });
    if (added.length < read.length) {
      toast("We couldn't read a photo. Try a JPG or PNG.");
    } else if (chosen.length > room) {
      toast(`Only the first ${MAX_LISTING_PHOTOS} photos were kept.`);
    }
  };
  const removeCover = () => {
    URL.revokeObjectURL(cover.url);
    onEdit({ photos: others });
  };
  const makeCover = (photo: DraftPhoto) =>
    onEdit({ photos: [photo, ...photos.filter((one) => one !== photo)] });

  const describe = (field: string) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
  });
  const error = (field: string) =>
    errors[field] && (
      <p id={`${id}-${field}-error`} className={ask.error}>
        {errors[field]}
      </p>
    );

  return (
    <div className={styles.print}>
      <div className={styles.photos} data-field="photos">
        {cover ? (
          <>
            <div className={styles.cover}>
              <Image src={cover.url} alt="Cover photo" fill unoptimized />
              <span className={styles.remove}>
                <Action emphasis="quiet" size="small" onClick={removeCover}>
                  Remove
                </Action>
              </span>
            </div>
            <div className={styles.roll}>
              {others.map((photo, index) => (
                <button
                  key={photo.url}
                  type="button"
                  className={styles.thumb}
                  aria-label={`Make photo ${index + 2} the cover`}
                  title="Make this the cover"
                  onClick={() => makeCover(photo)}
                >
                  <Image src={photo.url} alt="" width={44} height={44} unoptimized />
                </button>
              ))}
              {photos.length < MAX_LISTING_PHOTOS && (
                <Action
                  emphasis="secondary"
                  size="small"
                  pending={reading}
                  onClick={() => files.current?.click()}
                >
                  Add more
                </Action>
              )}
            </div>
          </>
        ) : (
          <button
            type="button"
            className={styles.empty}
            aria-busy={reading || undefined}
            onClick={() => files.current?.click()}
            {...describe("photos")}
          >
            <Icon name="camera" size={28} />
            {reading ? "Adding…" : "Add photos"}
            <small>Up to {MAX_LISTING_PHOTOS}</small>
          </button>
        )}
        <input
          ref={files}
          type="file"
          accept="image/*"
          multiple
          hidden
          aria-label="Photo files"
          onChange={add}
        />
        {error("photos")}
      </div>

      <div data-field="name" data-invalid={errors.name ? true : undefined}>
        <label htmlFor={`${id}-name`} className={ask.question}>
          Their name
        </label>
        <input
          id={`${id}-name`}
          className={styles.name}
          maxLength={PET_NAME_MAX_LENGTH}
          autoComplete="off"
          placeholder="Write it here"
          value={name}
          onChange={(event) => onEdit({ name: event.currentTarget.value })}
          {...describe("name")}
        />
        {error("name")}
      </div>

      <div data-field="breed" data-invalid={errors.breed ? true : undefined}>
        <div className={styles.breedHead}>
          <label htmlFor={`${id}-breed`} className={ask.question}>
            Their breed
          </label>
          <Action
            emphasis="secondary"
            size="small"
            aria-pressed={breed === MIXED_BREED}
            onClick={() => onEdit({ breed: MIXED_BREED })}
          >
            Mixed, or I’m not sure
          </Action>
        </div>
        <SuggestInput
          id={`${id}-breed`}
          className={styles.breed}
          maxLength={BREED_MAX_LENGTH}
          placeholder="Labrador, Persian, Indie…"
          listLabel="Breeds"
          value={breed}
          suggestions={
            breed === MIXED_BREED
              ? []
              : suggestBreeds(breed, species).map((label) => ({ key: label, label }))
          }
          onText={(text) => onEdit({ breed: text })}
          onPick={({ label }) => onEdit({ breed: label })}
          {...describe("breed")}
        />
        {error("breed")}
      </div>
    </div>
  );
}
