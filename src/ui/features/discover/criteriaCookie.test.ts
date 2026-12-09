import { describe, expect, it } from "vitest";
import { DEFAULT_ANSWERS } from "@/domain/matching/criteria";
import { decodeCriteria, encodeCriteria } from "./criteriaCookie";

describe("criteria cookie", () => {
  it("round-trips the answers", () => {
    const answers = {
      home: "house",
      household: "dog",
      away: "most_of_day",
    } as const;
    expect(decodeCriteria(encodeCriteria(answers))).toEqual(answers);
  });

  it("round-trips the area and radius", () => {
    const selection = {
      ...DEFAULT_ANSWERS,
      localityId: "7b6f2a52-1c1a-4f5e-9d4e-0a6f3a1b2c01",
      radiusKm: 25,
    };
    expect(decodeCriteria(encodeCriteria(selection))).toEqual(selection);
  });

  it("drops anything beyond the known fields", () => {
    const raw = encodeCriteria({
      ...DEFAULT_ANSWERS,
      email: "a@b.c",
    } as never);
    expect(Object.keys(JSON.parse(raw))).toEqual(["home", "household", "away"]);
  });

  it.each([
    undefined,
    "",
    "not json",
    "{}",
    '{"home":"castle","household":"adults","away":"few_hours"}',
  ])("returns null for %j", (raw) => {
    expect(decodeCriteria(raw)).toBeNull();
  });
});
