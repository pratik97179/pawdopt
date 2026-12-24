/** Longest side a stored profile photo has, in pixels. */
export const PROFILE_PHOTO_PX = 640;

/**
 * Address of an uploaded profile photo.
 * @param key the stored photo's key, or null when there is none
 * @returns its URL path, or undefined
 */
export function profilePhotoUrl(key: string | null | undefined) {
  return key ? `/uploads/profiles/${key}.webp` : undefined;
}
