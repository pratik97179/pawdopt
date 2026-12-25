import { describe, expect, it } from "vitest";
import { parseEmail } from "./Email";

describe("parseEmail", () => {
  it("trims and lower-cases a valid address", () => {
    expect(parseEmail("  Asha@Example.COM ")).toEqual({
      ok: true,
      value: "asha@example.com",
    });
  });

  it.each([
    "",
    "asha",
    "asha@",
    "@example.com",
    "a b@example.com",
    "a@b",
    "a@b..com",
  ])("rejects %j with the inline copy", (raw) => {
    const result = parseEmail(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("VALIDATION");
      expect(result.error.message).toBe("Enter an email like name@example.com");
    }
  });
});
