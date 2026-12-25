import { describe, expect, it } from "vitest";
import { InMemoryRateLimiter } from "../../../../tests/support/InMemoryRateLimiter";
import { limitSignInLinks, SIGN_IN_LIMIT_MESSAGE } from "./limitSignInLinks";

const HOUR = 60 * 60 * 1000;

function setup() {
  const clock = { now: new Date("2026-12-09T10:10:00Z") };
  return { clock, limiter: new InMemoryRateLimiter(() => clock.now) };
}

describe("limitSignInLinks", () => {
  it("allows five requests and rejects the sixth with the sign-in copy", async () => {
    const { limiter } = setup();
    for (let i = 0; i < 5; i++) {
      expect((await limitSignInLinks(limiter, "a@x.dev")).ok).toBe(true);
    }

    const sixth = await limitSignInLinks(limiter, "a@x.dev");

    expect(sixth).toEqual({
      ok: false,
      error: { code: "RATE_LIMITED", message: SIGN_IN_LIMIT_MESSAGE },
    });
    expect(SIGN_IN_LIMIT_MESSAGE).toBe(
      "Too many sign-in links. Try again in an hour.",
    );
  });

  it("treats email case-insensitively", async () => {
    const { limiter } = setup();
    for (let i = 0; i < 5; i++) await limitSignInLinks(limiter, "A@X.dev");

    const result = await limitSignInLinks(limiter, " a@x.DEV ");

    expect(result.ok).toBe(false);
  });

  it("counts each email separately", async () => {
    const { limiter } = setup();
    for (let i = 0; i < 6; i++) await limitSignInLinks(limiter, "a@x.dev");

    expect((await limitSignInLinks(limiter, "b@x.dev")).ok).toBe(true);
  });

  it("allows requests again after the window rolls over", async () => {
    const { clock, limiter } = setup();
    for (let i = 0; i < 6; i++) await limitSignInLinks(limiter, "a@x.dev");

    clock.now = new Date(clock.now.getTime() + HOUR);

    expect((await limitSignInLinks(limiter, "a@x.dev")).ok).toBe(true);
  });
});
