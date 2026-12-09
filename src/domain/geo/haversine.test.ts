import { describe, expect, it } from "vitest";
import { haversineKm } from "./haversine";

const indiranagar = { lat: 12.971891, lng: 77.641154 };
const koramangala = { lat: 12.935192, lng: 77.62448 };

describe("haversineKm", () => {
  it("is zero for the same point", () => {
    expect(haversineKm(indiranagar, indiranagar)).toBe(0);
  });

  it("measures Indiranagar to Koramangala at about 4.46 km", () => {
    expect(haversineKm(indiranagar, koramangala)).toBeCloseTo(4.46, 2);
  });

  it("is symmetric", () => {
    expect(haversineKm(indiranagar, koramangala)).toBeCloseTo(
      haversineKm(koramangala, indiranagar),
      9,
    );
  });
});
