import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { DeckSkeleton } from "@/ui/design-system/patterns/MatchDeck/DeckSkeleton";

/** Discover placeholder while the first matches load. */
export default function Loading() {
  return (
    <PageGrid layout="5/7" as="section">
      <div />
      <DeckSkeleton />
    </PageGrid>
  );
}
