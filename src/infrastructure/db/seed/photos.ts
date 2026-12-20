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

/**
 * Reads the size of one seed photo's largest variant in public/seed.
 * @param source file name without extension
 * @returns the stored path and the size of its largest variant
 */
async function loadPhoto(source: string): Promise<SeedPhoto> {
  const pathBase = `/seed/${source}`;
  const largest = path.join(
    process.cwd(),
    "public",
    photoVariantPath(pathBase, PHOTO_WIDTHS[0]),
  );
  const { width, height } = await sharp(largest).metadata();
  return { pathBase, width, height };
}

/**
 * Loads the seed photos stored under public/seed.
 * @returns stored photo by key
 */
export async function loadSeedPhotos(): Promise<Map<PhotoKey, SeedPhoto>> {
  const entries = Object.entries(PHOTO_SOURCES) as [PhotoKey, string][];
  return new Map(
    await Promise.all(
      entries.map(
        async ([key, source]) => [key, await loadPhoto(source)] as const,
      ),
    ),
  );
}
