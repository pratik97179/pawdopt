import { describe, expect, it } from "vitest";
import {
  decodeDismissed,
  encodeDismissed,
  MAX_REMEMBERED,
} from "./dismissedCookie";

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

describe("dismissed cookie", () => {
  it("round-trips ids without repeats", () => {
    const value = encodeDismissed([id(1), id(2)], id(1));
    expect(decodeDismissed(value)).toEqual([id(2), id(1)]);
  });

  it("keeps only the newest ids past the cap", () => {
    const many = Array.from({ length: MAX_REMEMBERED }, (_, i) => id(i));
    const out = decodeDismissed(encodeDismissed(many, id(999)));
    expect(out).toHaveLength(MAX_REMEMBERED);
    expect(out.at(-1)).toBe(id(999));
    expect(out).not.toContain(id(0));
  });

  it("ignores absent or malformed values", () => {
    expect(decodeDismissed(undefined)).toEqual([]);
    expect(decodeDismissed("{")).toEqual([]);
    expect(decodeDismissed('["x"]')).toEqual([]);
  });
});
