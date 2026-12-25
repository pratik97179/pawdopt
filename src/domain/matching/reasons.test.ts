import { describe, expect, it } from "vitest";
import { criteria, pet } from "./fixtures";
import { reasons } from "./reasons";

describe("reasons", () => {
  it("never returns more than three", () => {
    const list = reasons(pet(), criteria({ household: "kids" }));
    expect(list).toHaveLength(3);
  });

  it("leads with the household reason, then home, then time alone", () => {
    expect(
      reasons(pet({ maxAloneHours: 8 }), criteria({ household: "kids" })),
    ).toEqual(["Good with kids", "Settles in flats", "Fine alone for 8 hours"]);
  });

  it("skips the household and flat reasons when they were not asked for", () => {
    expect(
      reasons(pet({ distanceKm: 3.4 }), criteria({ home: "house" })),
    ).toEqual(["Fine alone for 8 hours", "3 km away"]);
  });

  it("phrases cats and dogs from the copy table", () => {
    expect(reasons(pet(), criteria({ household: "cat" }))[0]).toBe(
      "Good with cats",
    );
    expect(reasons(pet(), criteria({ household: "dog" }))[0]).toBe(
      "Good with other dogs",
    );
  });
});
