/** Tried from the best until the photo is small enough. */
const QUALITIES = [0.88, 0.76, 0.6, 0.4];

export type PhotoSize = Readonly<{ width: number; height: number }>;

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
 * @param maxBytes size the JPEG should stay under
 * @returns the JPEG, or null when the browser cannot read the file
 */
export async function drawJpeg(
  file: File,
  frame: (photo: PhotoSize) => Frame,
  maxBytes = Infinity,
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
  let jpeg: Blob | null = null;
  for (const quality of QUALITIES) {
    jpeg = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (!jpeg || jpeg.size <= maxBytes) break;
  }
  return jpeg;
}
