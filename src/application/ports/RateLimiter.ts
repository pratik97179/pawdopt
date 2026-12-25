import type { Result } from "@/domain/shared/Result";

export interface RateLimiter {
  /**
   * Counts one hit against a fixed window.
   * @param key what is limited, such as `magic-link:name@example.com`
   * @param limit hits allowed per window
   * @param windowSeconds window length
   * @returns ok while within the limit, RATE_LIMITED once exceeded
   */
  hit(key: string, limit: number, windowSeconds: number): Promise<Result<void>>;
}
