import { cache } from "react";
import { cookies } from "next/headers";
import { getActor } from "@/composition/auth";
import { loadMatchCriteria } from "@/composition/criteria";
import { getPetProfile } from "@/composition/discovery";
import {
  CRITERIA_COOKIE,
  decodeCriteria,
} from "@/ui/features/discover/criteriaCookie";

/** The profile for the signed-in or guest viewer, loaded once per request. */
export const loadPet = cache(async (id: string) => {
  const [actor, cookieStore] = await Promise.all([getActor(), cookies()]);
  const saved =
    (await loadMatchCriteria(actor)) ??
    decodeCriteria(cookieStore.get(CRITERIA_COOKIE)?.value);
  return getPetProfile({ petId: id }, saved);
});
