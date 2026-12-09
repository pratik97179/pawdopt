import { randomUUID } from "node:crypto";
import type { Mailer, MailMessage } from "@/application/ports/Mailer";
import { ok, type Result } from "@/domain/shared/Result";

export class ConsoleMailer implements Mailer {
  /**
   * Logs recipient and subject only, so links and tokens never reach logs.
   * @param message mail to "send"
   * @returns a generated id
   */
  async send(message: MailMessage): Promise<Result<{ id: string }>> {
    console.info(`[mail] to=${message.to} subject="${message.subject}"`);
    return ok({ id: randomUUID() });
  }
}
