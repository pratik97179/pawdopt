import { describe, expect, it } from "vitest";
import { selectMailDriver } from "./selectDriver";

describe("selectMailDriver", () => {
  it.each([
    [{ MAIL_DRIVER: "capture", RESEND_API_KEY: "k" }, "capture"],
    [{ MAIL_DRIVER: "console", RESEND_API_KEY: "k" }, "console"],
    [{ MAIL_DRIVER: "resend" }, "resend"],
    [{ RESEND_API_KEY: "k" }, "resend"],
    [{}, "console"],
    [{ MAIL_DRIVER: "bogus" }, "console"],
    [{ MAIL_DRIVER: "bogus", RESEND_API_KEY: "k" }, "resend"],
  ])("%j selects %s", (env, expected) => {
    expect(selectMailDriver(env)).toBe(expected);
  });
});
