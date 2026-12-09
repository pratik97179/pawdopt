import { desc, eq } from "drizzle-orm";
import type { Mailer, MailMessage } from "@/application/ports/Mailer";
import { ok, type Result } from "@/domain/shared/Result";
import type { Database } from "../db/connection";
import { testMail } from "../db/schema/testMail";
import { extractLinks } from "./links";

export type CapturedMail = {
  subject: string;
  html: string;
  text: string;
  links: string[];
};

export class CaptureMailer implements Mailer {
  /** @param db database that holds the test_mail table */
  constructor(private readonly db: Database) {}

  /**
   * Stores the mail in test_mail for tests to read.
   * @param message mail to capture
   * @returns the stored row id
   */
  async send(message: MailMessage): Promise<Result<{ id: string }>> {
    const [row] = await this.db
      .insert(testMail)
      .values({ ...message, to: message.to.toLowerCase() })
      .returning({ id: testMail.id });
    return ok({ id: row.id });
  }

  /**
   * Finds the most recent mail sent to an address.
   * @param to recipient address
   * @returns the mail with its links, or null when none was sent
   */
  async latestTo(to: string): Promise<CapturedMail | null> {
    const [row] = await this.db
      .select()
      .from(testMail)
      .where(eq(testMail.to, to.toLowerCase()))
      .orderBy(desc(testMail.createdAt))
      .limit(1);
    if (!row) return null;
    return {
      subject: row.subject,
      html: row.html,
      text: row.text,
      links: extractLinks(row.html),
    };
  }
}
