import { PROFILE_PHOTO_PX } from "@/domain/user/profilePhoto";

/**
 * Shrinks a chosen photo to the square that is stored, so a large camera
 * photo uploads quickly and the server never sees where it was taken.
 * @param file the file the user picked
 * @returns a small JPEG, or null when the browser cannot read the file
 */
export async function squarePhoto(file: File): Promise<Blob | null> {
  const photo = await createImageBitmap(file).catch(() => null);
  if (!photo) return null;
  const side = Math.min(photo.width, photo.height);
  const size = Math.min(side, PROFILE_PHOTO_PX);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  // JPEG has no transparency; without this, clear areas turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, size, size);
  context.drawImage(
    photo,
    (photo.width - side) / 2,
    (photo.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  );
  photo.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
}
