import { afterEach, expect, it, vi } from "vitest";
import { ConsoleMailer } from "./ConsoleMailer";

afterEach(() => vi.restoreAllMocks());

it("logs recipient and subject but never the body or links", async () => {
  const info = vi.spyOn(console, "info").mockImplementation(() => {});

  const result = await new ConsoleMailer().send({
    to: "a@test.pawdopt.dev",
    subject: "Your link",
    html: '<a href="https://x.test/secret-token">go</a>',
    text: "https://x.test/secret-token",
  });

  expect(result.ok).toBe(true);
  const logged = info.mock.calls.flat().join(" ");
  expect(logged).toContain("a@test.pawdopt.dev");
  expect(logged).toContain("Your link");
  expect(logged).not.toContain("secret-token");
});
