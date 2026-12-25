import type { Page } from "@playwright/test";

const AREAS: Readonly<Record<string, readonly [number, number]>> = {
  Indiranagar: [12.971891, 77.641154],
  Koramangala: [12.935192, 77.62448],
  "Koramangala 4th Block Extension": [12.9338, 77.6293],
  "HSR Layout": [12.9116, 77.6473],
  Malleshwaram: [13.0035, 77.5647],
};

const feature = (name: string, featureType = "locality") => {
  const [latitude, longitude] = AREAS[name] ?? [12.9675, 77.6389];
  return {
    type: "Feature",
    properties: {
      name,
      feature_type: featureType,
      coordinates: { latitude, longitude },
    },
  };
};

/**
 * Answers Mapbox geocoding with fixed Bengaluru areas, since the real token
 * only answers on the dev origin.
 * @param page the page whose requests to answer
 */
export async function mockMapbox(page: Page): Promise<void> {
  await page.route("https://api.mapbox.com/search/geocode/v6/**", (route) => {
    const url = new URL(route.request().url());
    const features = url.pathname.endsWith("/reverse")
      ? [feature("Binnamangala", "neighborhood"), feature("Indiranagar")]
      : Object.keys(AREAS)
          .filter((name) =>
            name
              .toLowerCase()
              .split(/\s+/)
              .some((word) => word.startsWith((url.searchParams.get("q") ?? "").toLowerCase())),
          )
          .map((name) => feature(name));
    return route.fulfill({ json: { type: "FeatureCollection", features } });
  });
}
