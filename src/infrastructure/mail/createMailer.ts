import type { Mailer } from "@/application/ports/Mailer";
import { getDb } from "../db/client";
import { CaptureMailer } from "./CaptureMailer";
import { ConsoleMailer } from "./ConsoleMailer";
import { ResendMailer } from "./ResendMailer";
import { selectMailDriver } from "./selectDriver";

/**
 * Builds the mailer for the configured driver.
 * @param env environment variables
 * @returns the mailer adapter
 */
export function createMailer(
  env: Record<string, string | undefined> = process.env,
): Mailer {
  switch (selectMailDriver(env)) {
    case "capture":
      return new CaptureMailer(getDb());
    case "resend":
      return new ResendMailer(
        env.RESEND_API_KEY ?? "",
        env.EMAIL_FROM ?? "Pawdopt <onboarding@resend.dev>",
      );
    default:
      return new ConsoleMailer();
  }
}

let mailer: Mailer | undefined;

/** @returns the shared mailer for this process */
export function getMailer(): Mailer {
  return (mailer ??= createMailer());
}
