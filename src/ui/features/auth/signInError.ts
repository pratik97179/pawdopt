const LINK_EXPIRED_COPY = "That link has expired. Send a new one.";
const GOOGLE_UNFINISHED_COPY =
  "Google sign-in didn't finish. Try again, or use an email link.";
const SIGN_IN_FAILED_COPY = "We couldn't sign you in. Try again.";

/**
 * Explains the error code Auth.js adds to the sign-in URL.
 * @param code the `error` query value
 * @returns the notice to show, or undefined when there was no error
 */
export function signInErrorCopy(code: string | undefined): string | undefined {
  if (!code) return undefined;
  if (code === "Verification") return LINK_EXPIRED_COPY;
  if (code === "OAuthCallbackError") return GOOGLE_UNFINISHED_COPY;
  return SIGN_IN_FAILED_COPY;
}
