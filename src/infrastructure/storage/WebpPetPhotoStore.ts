import { randomUUID } from "node:crypto";
import sharp from "sharp";
import type {
  PetPhotoStore,
  StoredPetPhoto,
} from "@/application/ports/PetPhotoStore";
import { PHOTO_WIDTHS, photoVariantPath } from "@/domain/pet/PhotoVariants";
import type { FileStore } from "./FileStore";

const MAX_INPUT_PIXELS = 50_000_000;
const FOLDER = "pets";
const PUBLIC_PATH = `/uploads/${FOLDER}`;
const KEY = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
const FILE = new RegExp(`^${KEY}-(?:${PHOTO_WIDTHS.join("|")})\\.webp$`);
const PATH_BASE = new RegExp(`^${PUBLIC_PATH}/(${KEY})$`);

/** Turns pet photos into WebP files, one for each size the app shows. */
export class WebpPetPhotoStore implements PetPhotoStore {
  constructor(private readonly files: FileStore) {}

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
    await Promise.all(
      PHOTO_WIDTHS.map((width, index) =>
        this.files.write(
          photoVariantPath(`${FOLDER}/${key}`, width),
          sizes[index].data,
        ),
      ),
    );
    const { width, height } = sizes[0].info;
    return { pathBase: `${PUBLIC_PATH}/${key}`, width, height };
  }

  async read(file: string): Promise<Uint8Array | null> {
    return FILE.test(file) ? this.files.read(`${FOLDER}/${file}`) : null;
  }

  async remove(pathBase: string): Promise<void> {
    const key = PATH_BASE.exec(pathBase)?.[1];
    if (!key) return;
    await Promise.all(
      PHOTO_WIDTHS.map((width) =>
        this.files.remove(photoVariantPath(`${FOLDER}/${key}`, width)),
      ),
    );
  }
}
