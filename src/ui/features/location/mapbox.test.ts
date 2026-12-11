import { expect, it } from "vitest";
import { areaName, MAX_RESULTS, toPlaces } from "./mapbox";

const feature = (name: string, feature_type = "locality", lat = 12.9, lng = 77.6) => ({
  properties: { name, feature_type, coordinates: { latitude: lat, longitude: lng } },
});

it("keeps names of at most three words, one per name and region", () => {
  const places = toPlaces([
    feature("Indiranagar", "locality", 12.97, 77.64),
    feature("HAL 2nd Stage Extension"),
    feature("indiranagar", "neighborhood"),
    feature("HSR Layout"),
  ]);
  expect(places).toEqual([
    { name: "Indiranagar", context: "", lat: 12.97, lng: 77.64 },
    { name: "HSR Layout", context: "", lat: 12.9, lng: 77.6 },
  ]);
});

it("returns at most five places", () => {
  const many = Array.from({ length: 9 }, (_, i) => feature(`Area ${i}`));
  expect(toPlaces(many)).toHaveLength(MAX_RESULTS);
});

it("names a point by its locality before its neighbourhood", () => {
  expect(
    areaName([feature("Binnamangala", "neighborhood"), feature("Indiranagar")]),
  ).toBe("Indiranagar");
});

it("falls back to the first short name, or null", () => {
  expect(areaName([feature("Binnamangala", "neighborhood")])).toBe("Binnamangala");
  expect(areaName([feature("A Very Long Area Name", "locality")])).toBeNull();
  expect(areaName([])).toBeNull();
});
