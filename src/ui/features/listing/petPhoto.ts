import { MAX_PHOTO_BYTES } from "@/domain/pet/listingLimits";
import { PHOTO_WIDTHS } from "@/domain/pet/PhotoVariants";
import { drawJpeg, type PhotoSize } from "@/ui/photo/drawJpeg";

/** A photo picked for the listing, with an address to preview it from. */
export type DraftPhoto = Readonly<{ url: string; blob: Blob }>;

/**
 * Shrinks a chosen photo to the largest size the app shows, light enough to send with the others.
 * @param file the file the member picked
 * @returns the photo, or null when the browser cannot read the file
 */
export async function petPhoto(file: File): Promise<DraftPhoto | null> {
  const frame = ({ width, height }: PhotoSize) => {
    const scale = Math.min(1, PHOTO_WIDTHS[0] / Math.max(width, height));
    return {
      crop: { x: 0, y: 0, width, height },
      width: Math.round(width * scale),
      height: Math.round(height * scale),
    };
  };
  const blob = await drawJpeg(file, frame, MAX_PHOTO_BYTES);
  return blob && { blob, url: URL.createObjectURL(blob) };
}
