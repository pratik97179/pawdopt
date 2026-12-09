import { cookies } from "next/headers";
import { auth, getActor } from "@/composition/auth";
import { loadMatchCriteria } from "@/composition/criteria";
import { getMatches, listLocalities } from "@/composition/discovery";
import { DEFAULT_ANSWERS } from "@/domain/matching/criteria";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { DiscoverHero } from "@/ui/features/discover/DiscoverHero";
import { DECK_SIZE, toMatchSummary } from "@/ui/features/discover/matchSummary";
import { Greeting } from "@/ui/features/discover/Greeting";
import {
  CRITERIA_COOKIE,
  decodeCriteria,
} from "@/ui/features/discover/criteriaCookie";
import { updateCriteria } from "./actions";

/** Discover: greeting, the home sentence, the match count and the deck. */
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
    getMatches({ criteria: answers, limit: DECK_SIZE }),
    listLocalities(),
  ]);

  if (!matches.ok) {
    return (
      <PageGrid as="section">
        <Greeting name={session?.user?.name ?? null} />
        <p className="type-body" role="alert">
          {matches.error.message}
        </p>
      </PageGrid>
    );
  }

  return (
    <DiscoverHero
      greeting={<Greeting name={session?.user?.name ?? null} />}
      initial={answers}
      summary={toMatchSummary(matches.value)}
      localities={localities}
      update={updateCriteria}
    />
  );
}
