import { expect, it } from "vitest";
import { browseHref } from "./browseHref";

const answers = { home: "flat", household: "kids", away: "few_hours" } as const;

it("carries the three answers", () => {
  expect(browseHref(answers)).toBe(
    "/pets?home=flat&household=kids&away=few_hours",
  );
});

it("adds the place and radius when a place is chosen", () => {
  const place = { name: "HSR Layout", lat: 12.91, lng: 77.64 };
  expect(browseHref({ ...answers, place, radiusKm: 0 })).toBe(
    "/pets?home=flat&household=kids&away=few_hours&near=HSR+Layout&lat=12.91&lng=77.64&radius=0",
  );
});

it("leaves the radius out without a place", () => {
  expect(browseHref({ ...answers, radiusKm: 13 })).toBe(
    "/pets?home=flat&household=kids&away=few_hours",
  );
});
