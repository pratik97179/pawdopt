import { PageGrid } from "@/ui/features/layout/PageGrid";
import { ListStripSkeleton } from "@/ui/features/browse/ListStripSkeleton";
import { ResultsSkeleton } from "@/ui/features/browse/ResultsSkeleton";
import { FilterParamsProvider } from "@/ui/features/browse/useFilterParams";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { PetsHead } from "./PetsHead";
import styles from "./page.module.css";

/** The browse page with its cards and count blank while the pets load. */
export default function Loading() {
  return (
    <PageTransition>
      <PageGrid>
        <FilterParamsProvider>
          <div className={styles.main}>
            <PetsHead />
            <ListStripSkeleton />
            <div role="status" aria-label="Loading pets" className={styles.main}>
              <ResultsSkeleton />
            </div>
          </div>
        </FilterParamsProvider>
      </PageGrid>
    </PageTransition>
  );
}
