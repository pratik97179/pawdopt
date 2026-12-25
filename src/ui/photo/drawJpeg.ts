export type Frame = Readonly<{
  /** The part of the photo to keep, in its own pixels. */
  crop: Readonly<{ x: number; y: number; width: number; height: number }>;
  width: number;
  height: number;
}>;

/**
 * Redraws a chosen photo as a small JPEG, so a large camera photo uploads
 * quickly and the server never sees where it was taken.
 * @param file the file the user picked
 * @param frame picks the crop and the output size from the photo's own size
 * @returns the JPEG, or null when the browser cannot read the file
 */
export async function drawJpeg(
  file: File,
  frame: (photo: Readonly<{ width: number; height: number }>) => Frame,
): Promise<Blob | null> {
  const photo = await createImageBitmap(file).catch(() => null);
  if (!photo) return null;
  const { crop, width, height } = frame(photo);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  // JPEG has no transparency; without this, clear areas turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(
    photo,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    width,
    height,
  );
  photo.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
}
