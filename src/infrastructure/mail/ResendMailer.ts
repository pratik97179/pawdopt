import { Resend } from "resend";
import type { Mailer, MailMessage } from "@/application/ports/Mailer";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";

export class ResendMailer implements Mailer {
  private readonly client: Resend;

  /**
   * @param apiKey Resend API key
   * @param from sender shown to recipients
   */
  constructor(
    apiKey: string,
    private readonly from: string,
  ) {
    this.client = new Resend(apiKey);
  }

  /**
   * Sends through Resend.
   * @param message mail to send
   * @returns Resend's message id, or a CONFLICT failure when delivery is refused
   */
  async send(message: MailMessage): Promise<Result<{ id: string }>> {
    try {
      const { data, error } = await this.client.emails.send({
        from: this.from,
        ...message,
      });
      if (error || !data) {
        return err(domainError("CONFLICT", "The email could not be sent."));
      }
      return ok({ id: data.id });
    } catch {
      return err(domainError("CONFLICT", "The email could not be sent."));
    }
  }
}
