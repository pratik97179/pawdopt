import { describe, expect, it } from "vitest";
import {
  decodePetIds,
  encodePetIds,
  MAX_REMEMBERED,
} from "./petIdCookies";

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

describe("pet id cookies", () => {
  it("round-trips ids without repeats", () => {
    const value = encodePetIds([id(1), id(2)], id(1));
    expect(decodePetIds(value)).toEqual([id(2), id(1)]);
  });

  it("keeps only the newest ids past the cap", () => {
    const many = Array.from({ length: MAX_REMEMBERED }, (_, i) => id(i));
    const out = decodePetIds(encodePetIds(many, id(999)));
    expect(out).toHaveLength(MAX_REMEMBERED);
    expect(out.at(-1)).toBe(id(999));
    expect(out).not.toContain(id(0));
  });

  it("ignores absent or malformed values", () => {
    expect(decodePetIds(undefined)).toEqual([]);
    expect(decodePetIds("{")).toEqual([]);
    expect(decodePetIds('["x"]')).toEqual([]);
  });
});
