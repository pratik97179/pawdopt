import { auth, getActor } from "@/composition/auth";
import { DEFAULT_ANSWERS } from "@/domain/matching/criteria";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { DiscoverHero } from "@/ui/features/discover/DiscoverHero";
import { Greeting } from "@/ui/features/discover/Greeting";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { viewerAnswers, viewerLocation } from "../viewer";
import { dismissFromDeck, updateCriteria } from "./actions";
import { loadSummary } from "./loadSummary";

/** Discover: greeting, the home sentence, the match count and the deck. */
export default async function Home() {
  const [session, actor, saved, location] = await Promise.all([
    auth(),
    getActor(),
    viewerAnswers(),
    viewerLocation(),
  ]);
  const answers = { ...(saved ?? DEFAULT_ANSWERS), ...location };
  const summary = await loadSummary(actor, answers);

  if (!summary.ok) {
    return (
      <PageTransition>
        <PageGrid as="section">
          <Greeting name={session?.user?.name ?? null} />
          <p className="text-body" role="alert">
            {summary.message}
          </p>
        </PageGrid>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <DiscoverHero
        greeting={<Greeting name={session?.user?.name ?? null} />}
        initial={answers}
        summary={summary}
        update={updateCriteria}
        dismiss={dismissFromDeck}
      />
    </PageTransition>
  );
}
