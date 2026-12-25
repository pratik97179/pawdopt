import { limitSignInLinks as limitSignInLinksUseCase } from "@/application/use-cases/auth/limitSignInLinks";
import { getDb } from "@/infrastructure/db/client";
import { DrizzleRateLimiter } from "@/infrastructure/db/repositories/DrizzleRateLimiter";

/**
 * Counts a magic-link request against the database-backed limit.
 * @param email address the link is for
 * @returns ok, or RATE_LIMITED
 */
export function limitSignInLinks(email: string) {
  return limitSignInLinksUseCase(new DrizzleRateLimiter(getDb()), email);
}
