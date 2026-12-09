import type { Mailer } from "@/application/ports/Mailer";
import { getDb } from "@/infrastructure/db/client";
import {
  CaptureMailer,
  type CapturedMail,
} from "@/infrastructure/mail/CaptureMailer";
import { ConsoleMailer } from "@/infrastructure/mail/ConsoleMailer";
import { ResendMailer } from "@/infrastructure/mail/ResendMailer";
import { selectMailDriver } from "@/infrastructure/mail/selectDriver";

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

/**
 * Reads the latest captured mail for an address; only meaningful with MAIL_DRIVER=capture.
 * @param to recipient address
 * @returns the mail, or null when none exists
 */
export function latestCapturedMail(to: string): Promise<CapturedMail | null> {
  return new CaptureMailer(getDb()).latestTo(to);
}
