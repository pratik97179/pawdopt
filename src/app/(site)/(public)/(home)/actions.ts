"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getActor } from "@/composition/auth";
import { saveMatchCriteria } from "@/composition/criteria";
import { dismissPet, heartPet } from "@/composition/discovery";
import { matchAnswersSchema } from "@/application/dto/matchAnswers";
import {
  CRITERIA_COOKIE,
  CRITERIA_COOKIE_MAX_AGE,
  encodeCriteria,
} from "@/ui/features/discover/criteriaCookie";
import {
  DISMISSED_COOKIE,
  HEARTED_COOKIE,
  HEARTED_COOKIE_MAX_AGE,
  decodePetIds,
  encodePetIds,
} from "@/ui/features/discover/petIdCookies";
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
 * Keeps a guest's hearted pets in their browser.
 * @param petIds the pets, first hearted first
 */
async function rememberHearted(petIds: readonly string[]) {
  (await cookies()).set(HEARTED_COOKIE, JSON.stringify(petIds), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: HEARTED_COOKIE_MAX_AGE,
  });
}

/**
 * Hides a pet for 30 days (stored for adopters, session memory for guests),
 * takes it off the hearted ones and returns the refreshed deck.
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
  await heartPet(actor, { petId, hearted: false });

  const store = await cookies();
  const hearted = decodePetIds(store.get(HEARTED_COOKIE)?.value);
  if (hearted.includes(petId)) {
    await rememberHearted(hearted.filter((id) => id !== petId));
  }
  if (dismissed.value.stored) {
    revalidatePath("/");
  } else {
    store.set(
      DISMISSED_COOKIE,
      encodePetIds(decodePetIds(store.get(DISMISSED_COOKIE)?.value), petId),
      { httpOnly: true, sameSite: "lax", path: "/" },
    );
  }
  return loadSummary(actor, answers.data);
}

/**
 * Hearts a pet (stored for members, a cookie for guests) and returns the
 * refreshed deck. Pets a member hearted before signing in move from the
 * cookie to their shortlist on the way.
 * @param petId the pet
 * @param selection the answers the deck was built from
 * @returns the new count, cards and hearted pets, or an error message
 */
export async function heartFromDeck(
  petId: string,
  selection: unknown,
): Promise<CriteriaResult> {
  const answers = matchAnswersSchema.safeParse(selection);
  if (!answers.success) {
    return { ok: false, message: "Check your answers and try again." };
  }
  const actor = await getActor();
  const store = await cookies();
  const remembered = decodePetIds(store.get(HEARTED_COOKIE)?.value);
  if (actor?.role === "member") {
    for (const id of remembered) await heartPet(actor, { petId: id, hearted: true });
    store.delete(HEARTED_COOKIE);
  }
  const saved = await heartPet(actor, { petId, hearted: true });
  if (!saved.ok) return { ok: false, message: saved.error.message };
  if (!saved.value.stored) {
    await rememberHearted(decodePetIds(encodePetIds(remembered, petId)));
  }
  return loadSummary(actor, answers.data);
}
