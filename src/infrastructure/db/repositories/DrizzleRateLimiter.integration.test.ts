import { afterAll, expect, it } from "vitest";
import { createTestDb } from "../../../../tests/support/db";
import { DrizzleRateLimiter } from "./DrizzleRateLimiter";

const db = createTestDb();
const stamp = Date.now();

afterAll(() => db.$client.end());

it("admits exactly the limit when 10 hits arrive in parallel", async () => {
  const limiter = new DrizzleRateLimiter(db);
  const key = `parallel-${stamp}`;

  const results = await Promise.all(
    Array.from({ length: 10 }, () => limiter.hit(key, 5, 3600)),
  );

  expect(results.filter((r) => r.ok)).toHaveLength(5);
  const refused = results.filter((r) => !r.ok);
  expect(refused).toHaveLength(5);
  expect(refused[0]).toMatchObject({
    error: { code: "RATE_LIMITED" },
  });
});

it("starts a fresh count in the next window", async () => {
  const clock = { now: new Date("2026-12-09T10:10:00Z") };
  const limiter = new DrizzleRateLimiter(db, () => clock.now);
  const key = `rollover-${stamp}`;
  await limiter.hit(key, 1, 3600);
  expect((await limiter.hit(key, 1, 3600)).ok).toBe(false);

  clock.now = new Date("2026-12-09T11:00:00Z");

  expect((await limiter.hit(key, 1, 3600)).ok).toBe(true);
});
