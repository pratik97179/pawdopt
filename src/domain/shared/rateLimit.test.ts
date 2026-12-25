import { expect, it } from "vitest";
import { tooManyMessage, windowStart } from "./rateLimit";

it("floors a moment to the start of its window", () => {
  const start = windowStart(new Date("2026-12-09T10:59:59.999Z"), 3600);

  expect(start.toISOString()).toBe("2026-12-09T10:00:00.000Z");
});

it("starts the next window on the boundary", () => {
  const start = windowStart(new Date("2026-12-09T11:00:00.000Z"), 3600);

  expect(start.toISOString()).toBe("2026-12-09T11:00:00.000Z");
});

it("words the limit message", () => {
  expect(tooManyMessage("sign-in links", "an hour")).toBe(
    "Too many sign-in links. Try again in an hour.",
  );
});
