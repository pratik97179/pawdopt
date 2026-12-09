import { afterEach, describe, expect, it, vi } from "vitest";
import { CaptureMailer } from "@/infrastructure/mail/CaptureMailer";
import { ConsoleMailer } from "@/infrastructure/mail/ConsoleMailer";
import { ResendMailer } from "@/infrastructure/mail/ResendMailer";
import { createMailer } from "./container";

describe("createMailer", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("honours MAIL_DRIVER", () => {
    vi.stubEnv("DATABASE_URL", "postgres://u:p@localhost/db");

    expect(createMailer({ MAIL_DRIVER: "capture" })).toBeInstanceOf(
      CaptureMailer,
    );
    expect(
      createMailer({ MAIL_DRIVER: "console", RESEND_API_KEY: "k" }),
    ).toBeInstanceOf(ConsoleMailer);
  });

  it("falls back to resend with a key, else console", () => {
    expect(createMailer({ RESEND_API_KEY: "k" })).toBeInstanceOf(ResendMailer);
    expect(createMailer({})).toBeInstanceOf(ConsoleMailer);
  });
});
