import { expect, it } from "vitest";
import { browseHref } from "./browseHref";

const answers = { home: "flat", household: "kids", away: "few_hours" } as const;

it("carries the three answers", () => {
  expect(browseHref(answers)).toBe(
    "/pets?home=flat&household=kids&away=few_hours",
  );
});

it("adds the area and radius when chosen", () => {
  expect(browseHref({ ...answers, localityId: "loc 1", radiusKm: 25 })).toBe(
    "/pets?home=flat&household=kids&away=few_hours&locality=loc+1&radius=25",
  );
});
