import type { Species } from "@/domain/pet/Pet";
import type { StickerName } from "@/ui/system/primitives/Sticker/names";

/** The drawing of each sample pet, by the file its stand-in photo is stored under. */
const PORTRAITS: Readonly<Record<string, StickerName>> = {
  "/seed/1477884213360-7e9d7dcc1e48": "pets/spotted",
  "/seed/1495360010541-f48722b34f7d": "pets/tara",
  "/seed/1507146426996-ef05306b995a": "pets/coco",
  "/seed/1514888286974-6c03e2ca1dba": "pets/luna",
  "/seed/1517849845537-4d257902454a": "pets/toffee",
  "/seed/1518717758536-85ae29035b6d": "pets/bruno",
  "/seed/1526336024174-e58f5cdd8e13": "pets/calico",
  "/seed/1530281700549-e82e7bf110d6": "pets/tango",
  "/seed/1534361960057-19889db9621e": "pets/cloud",
  "/seed/1537151608828-ea2b11777ee8": "pets/raja",
  "/seed/1543466835-00a7907e9de1": "pets/biscuit",
  "/seed/1548199973-03cce0bbc87b": "pets/pair",
  "/seed/1552053831-71594a27632d": "pets/juniper",
  "/seed/1561037404-61cd46aa615b": "pets/pepper",
  "/seed/1573865526739-10659fec78a5": "pets/saffron",
  "/seed/1574158622682-e40e69881006": "pets/ziggy",
  "/seed/1583511655857-d19b40a7a54e": "pets/bao",
  "/seed/1587300003388-59208cc962cb": "pets/moti",
  "/seed/1596854407944-bf87f6fdd49e": "pets/marmalade",
};

/**
 * Picks the sticker for a pet that has no photo of its own.
 * @param species the pet's species, for one without any photo
 * @param pathBase public path of its photo, if it has one
 * @returns a sticker, or null when the photo is a real one to show
 */
export function portraitOf(
  species: Species,
  pathBase: string | undefined,
): StickerName | null {
  return pathBase === undefined ? species : (PORTRAITS[pathBase] ?? null);
}
