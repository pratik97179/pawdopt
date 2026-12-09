import { cookies } from "next/headers";
import { auth, getActor } from "@/composition/auth";
import { loadMatchCriteria } from "@/composition/criteria";
import { listLocalities } from "@/composition/discovery";
import { DEFAULT_ANSWERS } from "@/domain/matching/criteria";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { DiscoverHero } from "@/ui/features/discover/DiscoverHero";
import { Greeting } from "@/ui/features/discover/Greeting";
import {
  CRITERIA_COOKIE,
  decodeCriteria,
} from "@/ui/features/discover/criteriaCookie";
import { dismissFromDeck, updateCriteria } from "./actions";
import { loadSummary } from "./loadSummary";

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
  const [summary, localities] = await Promise.all([
    loadSummary(actor, answers),
    listLocalities(),
  ]);

  if (!summary.ok) {
    return (
      <PageGrid as="section">
        <Greeting name={session?.user?.name ?? null} />
        <p className="type-body" role="alert">
          {summary.message}
        </p>
      </PageGrid>
    );
  }

  return (
    <DiscoverHero
      greeting={<Greeting name={session?.user?.name ?? null} />}
      initial={answers}
      summary={summary}
      localities={localities}
      update={updateCriteria}
      dismiss={dismissFromDeck}
    />
  );
}
