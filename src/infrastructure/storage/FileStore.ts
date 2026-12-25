/** Where uploaded files are kept, by name such as "pets/<key>-800.webp". */
export interface FileStore {
  /** Saves a WebP image under a name. Throws when it could not be saved. */
  write(name: string, bytes: Uint8Array): Promise<void>;
  /** Reads a file; null when there is none. */
  read(name: string): Promise<Uint8Array | null>;
  /** Deletes a file; does nothing when already gone. */
  remove(name: string): Promise<void>;
}
