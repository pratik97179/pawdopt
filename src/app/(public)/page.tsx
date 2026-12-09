import { cookies } from "next/headers";
import { auth, getActor } from "@/composition/auth";
import { loadMatchCriteria } from "@/composition/criteria";
import { getMatches, listLocalities } from "@/composition/discovery";
import { DEFAULT_ANSWERS } from "@/domain/matching/criteria";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { DiscoverFilter } from "@/ui/features/discover/DiscoverFilter";
import { Greeting } from "@/ui/features/discover/Greeting";
import {
  CRITERIA_COOKIE,
  decodeCriteria,
} from "@/ui/features/discover/criteriaCookie";
import { updateCriteria } from "./actions";

/** Discover: greeting, the home sentence and how many pets fit it. */
export default async function Home() {
  const [session, actor, cookieStore] = await Promise.all([
    auth(),
    getActor(),
    cookies(),
  ]);
  const answers =
    (await loadMatchCriteria(actor)) ??
    decodeCriteria(cookieStore.get(CRITERIA_COOKIE)?.value) ??
    DEFAULT_ANSWERS;
  const [matches, localities] = await Promise.all([
    getMatches({ criteria: answers, limit: 1 }),
    listLocalities(),
  ]);

  return (
    <PageGrid as="section">
      <Greeting name={session?.user?.name ?? null} />
      {matches.ok ? (
        <DiscoverFilter
          initial={answers}
          summary={{
            ok: true,
            count: matches.value.total,
            locality: matches.value.locality.name,
            localityId: matches.value.locality.id,
            radiusKm: matches.value.radiusKm,
          }}
          localities={localities}
          update={updateCriteria}
        />
      ) : (
        <p className="type-body" role="alert">
          {matches.error.message}
        </p>
      )}
    </PageGrid>
  );
}
