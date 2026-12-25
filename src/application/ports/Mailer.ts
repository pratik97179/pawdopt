import type { Result } from "@/domain/shared/Result";

export type MailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

export interface Mailer {
  /**
   * Sends one email.
   * @param message recipient, subject and both bodies
   * @returns the provider's message id, or a failure
   */
  send(message: MailMessage): Promise<Result<{ id: string }>>;
}
