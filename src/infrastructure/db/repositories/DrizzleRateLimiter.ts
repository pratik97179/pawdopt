import { sql } from "drizzle-orm";
import type { RateLimiter } from "@/application/ports/RateLimiter";
import { domainError } from "@/domain/shared/DomainError";
import { windowStart } from "@/domain/shared/rateLimit";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { Database } from "../connection";
import { rateLimits } from "../schema";

export class DrizzleRateLimiter implements RateLimiter {
  constructor(
    private readonly db: Database,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async hit(
    key: string,
    limit: number,
    windowSeconds: number,
  ): Promise<Result<void>> {
    const [row] = await this.db
      .insert(rateLimits)
      .values({
        key,
        windowStart: windowStart(this.now(), windowSeconds),
        count: 1,
      })
      .onConflictDoUpdate({
        target: [rateLimits.key, rateLimits.windowStart],
        set: { count: sql`${rateLimits.count} + 1` },
      })
      .returning({ count: rateLimits.count });
    if (row.count > limit) {
      return err(domainError("RATE_LIMITED", "Too many requests."));
    }
    return ok(undefined);
  }
}
