import { describe, expect, it } from "vitest";
import { GUEST_GREETING, dayPart, greetingFor } from "./greetingText";

describe("greetingFor", () => {
  it("greets guests with the headline", () => {
    expect(greetingFor(null, new Date())).toBe(GUEST_GREETING);
  });

  it("uses the first name and India local time", () => {
    // 13:00 UTC is 18:30 in Kolkata
    const evening = new Date("2026-12-09T13:00:00Z");
    expect(greetingFor("Mira Kapoor", evening)).toBe("Good evening, Mira");
    // 03:00 UTC is 08:30 in Kolkata
    expect(greetingFor("Mira", new Date("2026-12-09T03:00:00Z"))).toBe(
      "Good morning, Mira",
    );
  });

  it("falls back to the headline when the name is blank", () => {
    expect(greetingFor("  ", new Date())).toBe(GUEST_GREETING);
  });

  it("splits the day at noon and five", () => {
    expect([11, 12, 16, 17].map(dayPart)).toEqual([
      "morning",
      "afternoon",
      "afternoon",
      "evening",
    ]);
  });
});
