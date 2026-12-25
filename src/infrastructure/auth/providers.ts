import type { Provider } from "next-auth/providers";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { getMailer } from "../mail/createMailer";
import { SIGN_IN_LINK_HOURS, sendSignInLink } from "./signInEmail";

/**
 * Builds the sign-in providers: Google (links to an existing user with the same
 * email, which Google has verified) and the emailed magic link.
 * @param env process environment carrying the Google client and mail sender
 * @returns Auth.js providers
 */
export function buildProviders(
  env: NodeJS.ProcessEnv = process.env,
): Provider[] {
  return [
    Google({
      clientId: env.AUTH_GOOGLE_ID,
      clientSecret: env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
    Resend({
      from: env.EMAIL_FROM,
      maxAge: SIGN_IN_LINK_HOURS * 60 * 60,
      sendVerificationRequest: sendSignInLink(getMailer),
    }),
  ];
}
