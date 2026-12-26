import type { PetArea } from "@/application/ports/PetAreaRepository";
import type { GeoPoint } from "@/domain/geo/haversine";
import type { StickerName } from "@/ui/system/primitives/Sticker/names";

export const CATEGORIES = [
  {
    id: "pets",
    label: "Pets",
    one: "pet",
    many: "pets",
    kind: "Pets nearby",
    sticker: "pair",
    mapbox: null,
  },
  {
    id: "vets",
    label: "Vets",
    one: "vet",
    many: "vets",
    kind: "Vet clinic",
    sticker: "patient",
    mapbox: "veterinarian",
  },
  {
    id: "stores",
    label: "Pet stores",
    one: "pet store",
    many: "pet stores",
    kind: "Pet store",
    sticker: "shopper",
    mapbox: "pet_store",
  },
] as const satisfies readonly Readonly<{
  id: string;
  label: string;
  /** The word after a count. */
  one: string;
  many: string;
  kind: string;
  sticker: StickerName;
  /** Mapbox search category; null for pins Pawdopt supplies itself. */
  mapbox: string | null;
}>[];

export type Category = (typeof CATEGORIES)[number]["id"];

/** A pin on the map: a neighbourhood with pets, or a place Mapbox knows of. */
export type MapPlace = GeoPoint &
  Readonly<{
    id: string;
    category: Category;
    name: string;
    area: string;
    about: string;
    phone: string;
    /** Set for neighbourhoods with pets on Pawdopt: their count and photos. */
    pets?: PetArea;
  }>;

/**
 * Shapes a neighbourhood with pets as a map pin.
 * @param pets the neighbourhood, its pet count and photos
 * @returns its pin
 */
export function petAreaPlace(pets: PetArea): MapPlace {
  const { id, name, lat, lng } = pets;
  return { id, category: "pets", name, lat, lng, area: "", about: "", phone: "", pets };
}

/** Mapbox returns at most this many places per category. */
const LIVE_LIMIT = "25";

type Feature = Readonly<{
  properties: Readonly<{
    mapbox_id: string;
    name: string;
    full_address?: string;
    address?: string;
    place_formatted?: string;
    coordinates: Readonly<{ latitude: number; longitude: number }>;
    context?: Readonly<
      Record<string, Readonly<{ name?: string }> | undefined>
    >;
    metadata?: Readonly<{ phone?: string }>;
  }>;
}>;

async function findCategory(
  category: Category,
  mapbox: string,
  near: GeoPoint,
  token: string,
  signal: AbortSignal,
): Promise<MapPlace[]> {
  const query = new URLSearchParams({
    proximity: `${near.lng},${near.lat}`,
    limit: LIVE_LIMIT,
    language: "en",
    access_token: token,
  });
  const response = await fetch(
    `https://api.mapbox.com/search/searchbox/v1/category/${mapbox}?${query}`,
    { signal },
  );
  if (!response.ok) throw new Error(`Mapbox answered ${response.status}`);
  const body = (await response.json()) as { features?: Feature[] };
  return (body.features ?? []).map(({ properties: p }) => ({
    id: p.mapbox_id,
    category,
    name: p.name,
    lat: p.coordinates.latitude,
    lng: p.coordinates.longitude,
    area: (
      p.context?.neighborhood?.name ??
      p.context?.locality?.name ??
      p.context?.place?.name ??
      ""
    ).trim(),
    about: p.full_address ?? p.address ?? p.place_formatted ?? "",
    phone: p.metadata?.phone ?? "",
  }));
}

/**
 * Finds vets and pet stores near a point with Mapbox category search.
 * A category Mapbox cannot answer for comes back empty.
 * @param near the point to search around
 * @param signal aborts a search for a location the viewer has moved from
 * @returns the places, each once
 */
export async function findLivePlaces(
  near: GeoPoint,
  signal: AbortSignal,
): Promise<MapPlace[]> {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (!token) return [];
  const found = await Promise.all(
    CATEGORIES.map(({ id, mapbox }) =>
      mapbox === null
        ? []
        : findCategory(id, mapbox, near, token, signal).catch(
            (error: unknown) => {
              if (signal.aborted) throw error;
              return [];
            },
          ),
    ),
  );
  const seen = new Set<string>();
  return found.flat().filter(({ id }) => !seen.has(id) && Boolean(seen.add(id)));
}
