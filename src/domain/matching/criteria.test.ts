import { expect, it } from "vitest";
import { CITY, MAX_RADIUS_KM, searchArea } from "./criteria";

const place = { name: "Indiranagar", lat: 12.97, lng: 77.64 };

it("searches the whole city without a place, whatever the radius", () => {
  expect(searchArea({ radiusKm: 5 })).toEqual({
    origin: CITY,
    radiusKm: MAX_RADIUS_KM,
    shownKm: MAX_RADIUS_KM,
  });
});

it("searches around the place at the chosen or default radius", () => {
  expect(searchArea({ place, radiusKm: 13 })).toEqual({
    origin: place,
    radiusKm: 13,
    shownKm: 13,
  });
  expect(searchArea({ place }).shownKm).toBe(10);
});

it("keeps radius 0 to the place's own streets", () => {
  expect(searchArea({ place, radiusKm: 0 })).toMatchObject({
    radiusKm: 1,
    shownKm: 0,
  });
});
