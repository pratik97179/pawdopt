import { describe, expect, it } from "vitest";
import { upcomingSlotStarts } from "./visitSlots";

describe("upcomingSlotStarts", () => {
  it("covers the next 14 days at 11:00 and 16:00 IST", () => {
    const starts = upcomingSlotStarts(new Date("2026-12-09T06:00:00Z"));

    expect(starts).toHaveLength(28);
    expect(starts[0].toISOString()).toBe("2026-12-10T05:30:00.000Z");
    expect(starts[27].toISOString()).toBe("2026-12-23T10:30:00.000Z");
  });

  it("counts days from the Bengaluru date, not the UTC one", () => {
    const [first] = upcomingSlotStarts(new Date("2026-12-09T20:00:00Z"));

    expect(first.toISOString()).toBe("2026-12-11T05:30:00.000Z");
  });
});
