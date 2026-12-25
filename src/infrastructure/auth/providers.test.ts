import { describe, expect, it } from "vitest";
import { buildProviders } from "./providers";

const env = {
  AUTH_GOOGLE_ID: "id",
  AUTH_GOOGLE_SECRET: "secret",
  EMAIL_FROM: "Pawdopt <a@b.co>",
} as unknown as NodeJS.ProcessEnv;

function resolved() {
  return buildProviders(env).map((p) => (typeof p === "function" ? p() : p));
}

describe("buildProviders", () => {
  it("includes Google and the email link", () => {
    expect(resolved().map((p) => p.id)).toEqual(["google", "resend"]);
  });

  it("links accounts by email on Google only", () => {
    const linking = Object.fromEntries(
      resolved().map((p) => [
        p.id,
        (p.options as { allowDangerousEmailAccountLinking?: boolean })
          ?.allowDangerousEmailAccountLinking,
      ]),
    );
    expect(linking.google).toBe(true);
    expect(linking.resend).toBeUndefined();
  });
});
