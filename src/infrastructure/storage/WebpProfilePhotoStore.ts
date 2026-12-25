import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { ProfilePhotoStore } from "@/application/ports/ProfilePhotoStore";
import { PROFILE_PHOTO_PX } from "@/domain/user/profilePhoto";

const MAX_INPUT_PIXELS = 50_000_000;
const KEY = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Keeps profile photos as files under one folder on this machine. */
export class LocalProfilePhotoStore implements ProfilePhotoStore {
  constructor(private readonly folder: string) {}

  async save(bytes: Uint8Array): Promise<string | null> {
    const photo = await sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize(PROFILE_PHOTO_PX, PROFILE_PHOTO_PX, { fit: "cover" })
      .webp({ quality: 82 })
      .toBuffer()
      .catch(() => null);
    if (!photo) return null;
    const key = randomUUID();
    await mkdir(this.folder, { recursive: true });
    await writeFile(this.file(key), photo);
    return key;
  }

  async read(key: string): Promise<Uint8Array | null> {
    if (!KEY.test(key)) return null;
    return readFile(this.file(key)).catch(() => null);
  }

  async remove(key: string): Promise<void> {
    if (KEY.test(key)) await rm(this.file(key), { force: true });
  }

  private file(key: string) {
    return path.join(this.folder, `${key}.webp`);
  }
}
