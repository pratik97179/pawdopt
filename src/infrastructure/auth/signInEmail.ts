import type { Mailer } from "@/application/ports/Mailer";
import { renderEmail } from "../mail/templates/layout";

export const SIGN_IN_SUBJECT = "Your Pawdopt sign-in link";
export const SIGN_IN_LINK_HOURS = 24;

/**
 * Builds the Auth.js sendVerificationRequest that delivers the link through the Mailer port.
 * @param getMailer resolves the mailer when a link is requested
 * @returns a function that sends the email and throws when delivery fails
 */
export function sendSignInLink(getMailer: () => Mailer) {
  return async ({
    identifier,
    url,
  }: {
    identifier: string;
    url: string;
  }): Promise<void> => {
    const { html, text } = renderEmail({
      heading: "Sign in to Pawdopt",
      paragraphs: ["Use the button below to sign in. No password needed."],
      action: { label: "Sign in", url },
      footnote: `This link works for ${SIGN_IN_LINK_HOURS} hours and only once. If you did not ask for it, ignore this email.`,
    });
    const result = await getMailer().send({
      to: identifier,
      subject: SIGN_IN_SUBJECT,
      html,
      text,
    });
    if (!result.ok) throw new Error(result.error.message);
  };
}
