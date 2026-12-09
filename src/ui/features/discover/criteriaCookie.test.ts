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

  it("drops anything beyond the three answers", () => {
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
