import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type {
  PetPhotoStore,
  StoredPetPhoto,
} from "@/application/ports/PetPhotoStore";
import { PHOTO_WIDTHS, photoVariantPath } from "@/domain/pet/PhotoVariants";

const MAX_INPUT_PIXELS = 50_000_000;
const PUBLIC_PATH = "/uploads/pets";
const KEY = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
const FILE = new RegExp(`^${KEY}-(?:${PHOTO_WIDTHS.join("|")})\\.webp$`);
const PATH_BASE = new RegExp(`^${PUBLIC_PATH}/(${KEY})$`);

/** Keeps pet photos as files under one folder on this machine. */
export class LocalPetPhotoStore implements PetPhotoStore {
  constructor(private readonly folder: string) {}

  async save(bytes: Uint8Array): Promise<StoredPetPhoto | null> {
    const sizes = await Promise.all(
      PHOTO_WIDTHS.map((width) =>
        sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS })
          .rotate()
          .resize({ width, withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer({ resolveWithObject: true }),
      ),
    ).catch(() => null);
    if (!sizes) return null;
    const key = randomUUID();
    await mkdir(this.folder, { recursive: true });
    await Promise.all(
      PHOTO_WIDTHS.map((width, index) =>
        writeFile(
          photoVariantPath(path.join(this.folder, key), width),
          sizes[index].data,
        ),
      ),
    );
    const { width, height } = sizes[0].info;
    return { pathBase: `${PUBLIC_PATH}/${key}`, width, height };
  }

  async read(file: string): Promise<Uint8Array | null> {
    if (!FILE.test(file)) return null;
    return readFile(path.join(this.folder, file)).catch(() => null);
  }

  async remove(pathBase: string): Promise<void> {
    const key = PATH_BASE.exec(pathBase)?.[1];
    if (!key) return;
    const base = path.join(this.folder, key);
    await Promise.all(
      PHOTO_WIDTHS.map((width) =>
        rm(photoVariantPath(base, width), { force: true }),
      ),
    );
  }
}
