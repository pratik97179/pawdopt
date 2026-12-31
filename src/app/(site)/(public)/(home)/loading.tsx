import { PageGrid } from "@/ui/features/layout/PageGrid";
import { IntroSkeleton } from "@/ui/features/discover/IntroSkeleton";
import { DeckSkeleton } from "@/ui/pets/MatchDeck/DeckSkeleton";
import { StageSkeleton } from "@/ui/features/discover/stage/StageSkeleton";
import hero from "@/ui/features/discover/DiscoverHero.module.css";
import { LoadingTransition } from "@/ui/system/foundations/motion/ViewTransition";

/** Discover placeholder while the first matches load. */
export default function Loading() {
  return (
    <LoadingTransition>
      <div className={hero.large}>
        <StageSkeleton />
      </div>
      <div className={hero.small}>
        <PageGrid layout="5/7" as="section" fill>
          <IntroSkeleton />
          <DeckSkeleton />
        </PageGrid>
      </div>
    </LoadingTransition>
  );
}
