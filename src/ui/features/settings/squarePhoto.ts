import { PROFILE_PHOTO_PX } from "@/domain/user/profilePhoto";
import { drawJpeg } from "@/ui/photo/drawJpeg";

/**
 * Shrinks a chosen photo to the square that is stored.
 * @param file the file the user picked
 * @returns a small JPEG, or null when the browser cannot read the file
 */
export function squarePhoto(file: File): Promise<Blob | null> {
  return drawJpeg(file, (photo) => {
    const side = Math.min(photo.width, photo.height);
    const size = Math.min(side, PROFILE_PHOTO_PX);
    return {
      crop: {
        x: (photo.width - side) / 2,
        y: (photo.height - side) / 2,
        width: side,
        height: side,
      },
      width: size,
      height: size,
    };
  });
}
