import { describe, expect, it } from "vitest";
import { databaseUrl } from "./url";

const env = { DATABASE_URL: "main-url", TEST_DATABASE_URL: "test-url" };

describe("databaseUrl", () => {
  it("uses DATABASE_URL by default", () => {
    expect(databaseUrl(env)).toBe("main-url");
  });

  it("uses TEST_DATABASE_URL when DB_TARGET is test", () => {
    expect(databaseUrl({ ...env, DB_TARGET: "test" })).toBe("test-url");
  });

  it("names the missing variable", () => {
    expect(() => databaseUrl({ DB_TARGET: "test" })).toThrow(
      "TEST_DATABASE_URL is not set",
    );
  });
});
