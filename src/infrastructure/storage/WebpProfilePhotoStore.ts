import { randomUUID } from "node:crypto";
import sharp from "sharp";
import type { ProfilePhotoStore } from "@/application/ports/ProfilePhotoStore";
import { PROFILE_PHOTO_PX } from "@/domain/user/profilePhoto";
import type { FileStore } from "./FileStore";

const MAX_INPUT_PIXELS = 50_000_000;
const KEY = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const fileOf = (key: string) => `profiles/${key}.webp`;

/** Turns profile photos into square WebP files. */
export class WebpProfilePhotoStore implements ProfilePhotoStore {
  constructor(private readonly files: FileStore) {}

  async save(bytes: Uint8Array): Promise<string | null> {
    const photo = await sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize(PROFILE_PHOTO_PX, PROFILE_PHOTO_PX, { fit: "cover" })
      .webp({ quality: 82 })
      .toBuffer()
      .catch(() => null);
    if (!photo) return null;
    const key = randomUUID();
    await this.files.write(fileOf(key), photo);
    return key;
  }

  async read(key: string): Promise<Uint8Array | null> {
    return KEY.test(key) ? this.files.read(fileOf(key)) : null;
  }

  async remove(key: string): Promise<void> {
    if (KEY.test(key)) await this.files.remove(fileOf(key));
  }
}
