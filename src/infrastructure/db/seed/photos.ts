import { access, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import {
  PHOTO_WIDTHS,
  photoVariantPath,
} from "../../../domain/pet/PhotoVariants";

// Unsplash stand-ins from the locked prototype, keyed by what they show.
export const PHOTO_SOURCES = {
  spotted: "1477884213360-7e9d7dcc1e48",
  stairsCat: "1495360010541-f48722b34f7d",
  puppy: "1507146426996-ef05306b995a",
  tuxedoCat: "1514888286974-6c03e2ca1dba",
  pug: "1517849845537-4d257902454a",
  chocolate: "1518717758536-85ae29035b6d",
  calicoCat: "1526336024174-e58f5cdd8e13",
  beach: "1530281700549-e82e7bf110d6",
  fluffy: "1534361960057-19889db9621e",
  corgi: "1537151608828-ea2b11777ee8",
  beagle: "1543466835-00a7907e9de1",
  pair: "1548199973-03cce0bbc87b",
  golden: "1552053831-71594a27632d",
  terrier: "1561037404-61cd46aa615b",
  gingerCat: "1573865526739-10659fec78a5",
  tabbyCat: "1574158622682-e40e69881006",
  frenchie: "1583511655857-d19b40a7a54e",
  shepherd: "1587300003388-59208cc962cb",
  roundCat: "1596854407944-bf87f6fdd49e",
} as const;

export type PhotoKey = keyof typeof PHOTO_SOURCES;
export type SeedPhoto = { pathBase: string; width: number; height: number };

const exists = (file: string) =>
  access(file).then(
    () => true,
    () => false,
  );

/**
 * Writes every size of one source photo into public/, skipping existing files.
 * @param source file name without extension
 * @returns the stored path and the size of its largest variant
 */
async function copyPhoto(source: string): Promise<SeedPhoto> {
  const root = process.cwd();
  const input = path.join(root, "design/directions/img", `${source}.jpg`);
  const pathBase = `/seed/${source}`;
  const output = (width: (typeof PHOTO_WIDTHS)[number]) =>
    path.join(root, "public", photoVariantPath(pathBase, width));

  for (const width of PHOTO_WIDTHS) {
    if (await exists(output(width))) continue;
    await sharp(input)
      .resize({ width, withoutEnlargement: true })
      .webp()
      .toFile(output(width));
  }
  const largest = await sharp(output(PHOTO_WIDTHS[0])).metadata();
  return { pathBase, width: largest.width, height: largest.height };
}

/**
 * Publishes the seed photos under public/seed.
 * @returns stored photo by key
 */
export async function copySeedPhotos(): Promise<Map<PhotoKey, SeedPhoto>> {
  await mkdir(path.join(process.cwd(), "public/seed"), { recursive: true });
  const entries = Object.entries(PHOTO_SOURCES) as [PhotoKey, string][];
  return new Map(
    await Promise.all(
      entries.map(
        async ([key, source]) => [key, await copyPhoto(source)] as const,
      ),
    ),
  );
}
