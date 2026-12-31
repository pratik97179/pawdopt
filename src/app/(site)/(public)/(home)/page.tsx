import { getActor, getSession } from "@/composition/auth";
import { listPetAreas } from "@/composition/petAreas";
import { DEFAULT_ANSWERS } from "@/domain/matching/criteria";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { DiscoverHero } from "@/ui/features/discover/DiscoverHero";
import { Greeting } from "@/ui/features/discover/Greeting";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { viewerAnswers, viewerLocation } from "../viewer";
import { dismissFromDeck, heartFromDeck, updateCriteria } from "./actions";
import { loadSummary } from "./loadSummary";

/** Discover: the adopter's home and the pets that fit it. */
export default async function Home() {
  const [session, actor, saved, location] = await Promise.all([
    getSession(),
    getActor(),
    viewerAnswers(),
    viewerLocation(),
  ]);
  const answers = { ...(saved ?? DEFAULT_ANSWERS), ...location };
  const [summary, areas] = await Promise.all([
    loadSummary(actor, answers),
    listPetAreas(),
  ]);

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
        areas={areas}
        update={updateCriteria}
        dismiss={dismissFromDeck}
        heart={heartFromDeck}
      />
    </PageTransition>
  );
}
