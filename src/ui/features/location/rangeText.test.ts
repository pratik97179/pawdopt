import { expect, it } from "vitest";
import { countScope } from "./rangeText";

const place = { name: "Indiranagar", lat: 12.97, lng: 77.64 };

it("says the radius around a chosen place", () => {
  expect(countScope(place, 13)).toBe("within 13 km");
});

it("says the place itself for radius 0", () => {
  expect(countScope(place, 0)).toBe("in Indiranagar");
});

it("says the city when no place is chosen", () => {
  expect(countScope(null, 30)).toBe("across Bengaluru");
});
