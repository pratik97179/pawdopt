"use server";

import { cookies } from "next/headers";
import { getActor } from "@/composition/auth";
import { saveMatchCriteria } from "@/composition/criteria";
import { dismissPet } from "@/composition/discovery";
import { matchAnswersSchema } from "@/application/dto/matchAnswers";
import {
  CRITERIA_COOKIE,
  CRITERIA_COOKIE_MAX_AGE,
  encodeCriteria,
} from "@/ui/features/discover/criteriaCookie";
import {
  DISMISSED_COOKIE,
  decodeDismissed,
  encodeDismissed,
} from "@/ui/features/discover/dismissedCookie";
import type { CriteriaResult } from "@/ui/features/discover/criteriaResult";
import { rememberLocation } from "../viewer";
import { loadSummary } from "./loadSummary";

/**
 * Saves the sentence answers and re-runs the match count.
 * @param input the sentence answers with optional area and radius
 * @returns the new count and area, or an error message
 */
export async function updateCriteria(input: unknown): Promise<CriteriaResult> {
  const saved = await saveMatchCriteria(await getActor(), input);
  if (!saved.ok) return { ok: false, message: saved.error.message };
  const { place, radiusKm } = saved.value.answers;
  await rememberLocation({ place, radiusKm });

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

  return loadSummary(await getActor(), saved.value.answers);
}

/**
 * Hides a pet for 30 days (stored for adopters, session memory for guests)
 * and returns the refreshed deck.
 * @param petId the pet passed on
 * @param selection the answers the deck was built from
 * @returns the new count and cards, or an error message
 */
export async function dismissFromDeck(
  petId: string,
  selection: unknown,
): Promise<CriteriaResult> {
  const answers = matchAnswersSchema.safeParse(selection);
  if (!answers.success) {
    return { ok: false, message: "Check your answers and try again." };
  }
  const actor = await getActor();
  const dismissed = await dismissPet(actor, { petId });
  if (!dismissed.ok) return { ok: false, message: dismissed.error.message };

  if (!dismissed.value.stored) {
    const store = await cookies();
    store.set(
      DISMISSED_COOKIE,
      encodeDismissed(
        decodeDismissed(store.get(DISMISSED_COOKIE)?.value),
        petId,
      ),
      { httpOnly: true, sameSite: "lax", path: "/" },
    );
  }
  return loadSummary(actor, answers.data);
}
