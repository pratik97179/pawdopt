export type StoredPetPhoto = Readonly<{
  /** Public path without size or extension; see photoVariantPath. */
  pathBase: string;
  width: number;
  height: number;
}>;

export interface PetPhotoStore {
  /**
   * Drops an upload's metadata and stores it in every size the app shows.
   * @returns the stored photo, or null when the bytes are not a readable image
   */
  save(bytes: Uint8Array): Promise<StoredPetPhoto | null>;
  /** Reads one stored size by its file name; null when there is none. */
  read(file: string): Promise<Uint8Array | null>;
  /** Deletes every size of a stored photo; does nothing when already gone. */
  remove(pathBase: string): Promise<void>;
}
