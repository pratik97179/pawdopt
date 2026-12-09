import type { RateLimiter } from "@/application/ports/RateLimiter";
import { domainError } from "@/domain/shared/DomainError";
import { windowStart } from "@/domain/shared/rateLimit";
import { err, ok, type Result } from "@/domain/shared/Result";

export class InMemoryRateLimiter implements RateLimiter {
  private readonly counts = new Map<string, number>();

  constructor(private readonly now: () => Date = () => new Date()) {}

  async hit(
    key: string,
    limit: number,
    windowSeconds: number,
  ): Promise<Result<void>> {
    const slot = `${key}@${windowStart(this.now(), windowSeconds).getTime()}`;
    const count = (this.counts.get(slot) ?? 0) + 1;
    this.counts.set(slot, count);
    return count > limit
      ? err(domainError("RATE_LIMITED", "Too many requests."))
      : ok(undefined);
  }
}
