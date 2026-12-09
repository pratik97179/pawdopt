"use server";

import { cookies } from "next/headers";
import { getActor } from "@/composition/auth";
import { saveMatchCriteria } from "@/composition/criteria";
import { getMatches } from "@/composition/discovery";
import {
  CRITERIA_COOKIE,
  CRITERIA_COOKIE_MAX_AGE,
  encodeCriteria,
} from "@/ui/features/discover/criteriaCookie";
import type { CriteriaResult } from "@/ui/features/discover/criteriaResult";

/**
 * Saves the sentence answers and re-runs the match count.
 * @param input the sentence answers with optional area and radius
 * @returns the new count and area, or an error message
 */
export async function updateCriteria(input: unknown): Promise<CriteriaResult> {
  const saved = await saveMatchCriteria(await getActor(), input);
  if (!saved.ok) return { ok: false, message: saved.error.message };

  if (!saved.value.stored) {
    (await cookies()).set(
      CRITERIA_COOKIE,
      encodeCriteria(saved.value.answers),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: CRITERIA_COOKIE_MAX_AGE,
      },
    );
  }

  const matches = await getMatches({ criteria: saved.value.answers, limit: 1 });
  if (!matches.ok) return { ok: false, message: matches.error.message };
  return {
    ok: true,
    count: matches.value.total,
    locality: matches.value.locality.name,
    localityId: matches.value.locality.id,
    radiusKm: matches.value.radiusKm,
  };
}
