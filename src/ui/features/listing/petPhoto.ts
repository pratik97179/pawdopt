import { PHOTO_WIDTHS } from "@/domain/pet/PhotoVariants";
import { drawJpeg } from "@/ui/photo/drawJpeg";

/** A photo picked for the listing, with an address to preview it from. */
export type DraftPhoto = Readonly<{ url: string; blob: Blob }>;

/**
 * Shrinks a chosen photo to the largest size the app shows.
 * @param file the file the member picked
 * @returns the photo, or null when the browser cannot read the file
 */
export async function petPhoto(file: File): Promise<DraftPhoto | null> {
  const blob = await drawJpeg(file, ({ width, height }) => {
    const scale = Math.min(1, PHOTO_WIDTHS[0] / Math.max(width, height));
    return {
      crop: { x: 0, y: 0, width, height },
      width: Math.round(width * scale),
      height: Math.round(height * scale),
    };
  });
  return blob && { blob, url: URL.createObjectURL(blob) };
}
