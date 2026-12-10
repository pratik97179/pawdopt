import type { GeoPoint } from "@/domain/geo/haversine";
import type { Place } from "@/domain/matching/criteria";

const BASE = "https://api.mapbox.com/search/geocode/v6";
const MAX_WORDS = 3;
export const MAX_RESULTS = 5;

const AREA_PARAMS = {
  types: "place,locality,neighborhood",
  language: "en",
};
const SEARCH_PARAMS = { ...AREA_PARAMS, autocomplete: "true", limit: "10" };

/** A search result: the place plus where it is, to tell same-named areas apart. */
export type PlaceResult = Place & Readonly<{ context: string }>;

type Feature = Readonly<{
  properties: Readonly<{
    name: string;
    feature_type: string;
    place_formatted?: string;
    coordinates: Readonly<{ latitude: number; longitude: number }>;
  }>;
}>;

const isShort = (name: string) =>
  name.trim().split(/\s+/).length <= MAX_WORDS;

/**
 * Turns Mapbox features into places with short names, one per name and region.
 * @param features the response's features, in Mapbox's order
 * @returns places named in at most three words, with where each one is
 */
export function toPlaces(features: readonly Feature[]): PlaceResult[] {
  const seen = new Set<string>();
  const places: PlaceResult[] = [];
  for (const { properties: p } of features) {
    const context = p.place_formatted?.trim() ?? "";
    const key = `${p.name.trim()}|${context}`.toLowerCase();
    if (!isShort(p.name) || seen.has(key)) continue;
    seen.add(key);
    places.push({
      name: p.name.trim(),
      context,
      lat: p.coordinates.latitude,
      lng: p.coordinates.longitude,
    });
  }
  return places.slice(0, MAX_RESULTS);
}

/**
 * Picks the name to show for a point: the locality when there is one, since
 * neighbourhoods are often too fine-grained for people to recognise.
 * @param features reverse-lookup features
 * @returns a name of at most three words, or null
 */
export function areaName(features: readonly Feature[]): string | null {
  const short = features.filter(({ properties }) => isShort(properties.name));
  const best =
    short.find(({ properties }) => properties.feature_type === "locality") ??
    short[0];
  return best?.properties.name.trim() ?? null;
}

async function geocode(
  path: "forward" | "reverse",
  params: Record<string, string>,
  signal?: AbortSignal,
): Promise<readonly Feature[]> {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (!token) throw new Error("Mapbox token is not configured");
  const query = new URLSearchParams({ ...params, access_token: token });
  const response = await fetch(`${BASE}/${path}?${query}`, { signal });
  if (!response.ok) throw new Error(`Mapbox answered ${response.status}`);
  const body = (await response.json()) as { features?: Feature[] };
  return body.features ?? [];
}

/**
 * Searches areas, towns and cities by name, nearest to a point first.
 * @param text what the adopter typed
 * @param near the point to rank results around
 * @param signal aborts a search the adopter has typed past
 * @returns up to five places
 */
export async function searchPlaces(
  text: string,
  near: GeoPoint,
  signal?: AbortSignal,
): Promise<PlaceResult[]> {
  const proximity = `${near.lng},${near.lat}`;
  return toPlaces(
    await geocode("forward", { ...SEARCH_PARAMS, proximity, q: text }, signal),
  );
}

/**
 * Names the area around a point.
 * @param point where the adopter is
 * @returns the area's name, or null when Mapbox has none
 */
export async function nameArea(point: GeoPoint): Promise<string | null> {
  return areaName(
    await geocode("reverse", {
      ...AREA_PARAMS,
      latitude: String(point.lat),
      longitude: String(point.lng),
    }),
  );
}
