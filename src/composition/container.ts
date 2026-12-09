import { getDb } from "@/infrastructure/db/client";
import {
  CaptureMailer,
  type CapturedMail,
} from "@/infrastructure/mail/CaptureMailer";

export { createMailer, getMailer } from "@/infrastructure/mail/createMailer";

/**
 * Reads the latest captured mail for an address; only meaningful with MAIL_DRIVER=capture.
 * @param to recipient address
 * @returns the mail, or null when none exists
 */
export function latestCapturedMail(to: string): Promise<CapturedMail | null> {
  return new CaptureMailer(getDb()).latestTo(to);
}
