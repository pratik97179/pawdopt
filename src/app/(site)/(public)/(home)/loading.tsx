import { PageGrid } from "@/ui/features/layout/PageGrid";
import { DeckSkeleton } from "@/ui/pets/MatchDeck/DeckSkeleton";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

/** Discover placeholder while the first matches load. */
export default function Loading() {
  return (
    <PageTransition>
      <PageGrid layout="5/7" as="section">
        <div />
        <DeckSkeleton />
      </PageGrid>
    </PageTransition>
  );
}
