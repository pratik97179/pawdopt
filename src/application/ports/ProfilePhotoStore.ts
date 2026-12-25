export interface ProfilePhotoStore {
  /**
   * Crops an upload to a square, drops its metadata and stores it.
   * @returns the new photo's key, or null when the bytes are not a readable image
   */
  save(bytes: Uint8Array): Promise<string | null>;
  /** Reads a stored photo as WebP; null when there is none under the key. */
  read(key: string): Promise<Uint8Array | null>;
  /** Deletes a stored photo; does nothing when it is already gone. */
  remove(key: string): Promise<void>;
}
