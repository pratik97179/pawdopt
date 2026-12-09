export const PHOTO_WIDTHS = [1600, 800, 320] as const;

export type PhotoWidth = (typeof PHOTO_WIDTHS)[number];

/**
 * Locates one stored size of a photo.
 * @param pathBase public path without size or extension
 * @param width which size
 * @returns the public path of that WebP file
 */
export function photoVariantPath(pathBase: string, width: PhotoWidth): string {
  return `${pathBase}-${width}.webp`;
}
