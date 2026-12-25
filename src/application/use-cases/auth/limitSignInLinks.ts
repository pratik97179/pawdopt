import { domainError } from "@/domain/shared/DomainError";
import { tooManyMessage } from "@/domain/shared/rateLimit";
import { err, type Result } from "@/domain/shared/Result";
import type { RateLimiter } from "../../ports/RateLimiter";

export const SIGN_IN_LINKS_PER_HOUR = 5;
export const SIGN_IN_LIMIT_MESSAGE = tooManyMessage("sign-in links", "an hour");

/**
 * Counts a magic-link request against the email's hourly allowance.
 * @param limiter rate limit store
 * @param email address the link is for, in any letter case
 * @returns ok, or RATE_LIMITED with the sign-in copy
 */
export async function limitSignInLinks(
  limiter: RateLimiter,
  email: string,
): Promise<Result<void>> {
  const result = await limiter.hit(
    `magic-link:${email.trim().toLowerCase()}`,
    SIGN_IN_LINKS_PER_HOUR,
    60 * 60,
  );
  if (result.ok || result.error.code !== "RATE_LIMITED") return result;
  return err(domainError("RATE_LIMITED", SIGN_IN_LIMIT_MESSAGE));
}
