import type { GeoPoint } from "@/domain/geo/haversine";
import type { AreaPoint } from "@/application/ports/AreaRepository";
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
    context?: Readonly<{ place?: Readonly<{ name: string }> }>;
    coordinates: Readonly<{ latitude: number; longitude: number }>;
  }>;
}>;

const BIG_CITIES =
  /\b(Mumbai|Delhi|Bengaluru|Bangalore|Hyderabad|Chennai|Kolkata|Pune|Ahmedabad|Jaipur|Lucknow|Surat|Kochi|Chandigarh|Gurugram|Gurgaon|Noida|Goa)\b/i;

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
  return areaFeature(features)?.properties.name.trim() ?? null;
}

function areaFeature(features: readonly Feature[]): Feature | undefined {
  const short = features.filter(({ properties }) => isShort(properties.name));
  return (
    short.find(({ properties }) => properties.feature_type === "locality") ??
    short[0]
  );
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
 * @param near the point to rank results around; without one, only places in
 * India are searched, those in its biggest cities first
 * @param signal aborts a search the adopter has typed past
 * @returns up to five places
 */
export async function searchPlaces(
  text: string,
  near?: GeoPoint,
  signal?: AbortSignal,
): Promise<PlaceResult[]> {
  const search = (reach: Record<string, string>) =>
    geocode("forward", { ...SEARCH_PARAMS, ...reach, q: text }, signal);
  if (near) {
    return toPlaces(await search({ proximity: `${near.lng},${near.lat}` }));
  }
  const inBigCity = ({ properties: p }: Feature) =>
    Number(BIG_CITIES.test(`${p.name} ${p.place_formatted ?? ""}`));
  return toPlaces(
    [...(await search({ country: "in" }))].sort(
      (a, b) => inBigCity(b) - inBigCity(a),
    ),
  );
}

const reverse = ({ lat, lng }: GeoPoint, signal?: AbortSignal) =>
  geocode(
    "reverse",
    { ...AREA_PARAMS, latitude: String(lat), longitude: String(lng) },
    signal,
  );

/**
 * Names the area around a point.
 * @param point where the adopter is
 * @returns the area's name, or null when Mapbox has none
 */
export async function nameArea(point: GeoPoint): Promise<string | null> {
  return areaName(await reverse(point));
}

/**
 * Names the area around a point and the city it is in.
 * @param point where the member lives
 * @param signal aborts a lookup the member has moved past
 * @returns the area at that point, or null when Mapbox has none
 */
export async function areaAt(
  point: GeoPoint,
  signal?: AbortSignal,
): Promise<AreaPoint | null> {
  const found = areaFeature(await reverse(point, signal))?.properties;
  if (!found) return null;
  const name = found.name.trim();
  return { ...point, name, city: found.context?.place?.name.trim() || name };
}
