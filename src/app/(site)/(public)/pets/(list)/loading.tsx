import { PageGrid } from "@/ui/features/layout/PageGrid";
import { ResultsSkeleton } from "@/ui/features/browse/ResultsSkeleton";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./page.module.css";

/** Browse placeholder shaped like the page while the pets load. */
export default function Loading() {
  return (
    <PageTransition>
      <PageGrid>
        <div className={styles.main} role="status" aria-label="Loading pets">
          <div className={styles.head}>
            <h1 className="type-title-1">Every pet looking for a home</h1>
            <Placeholder height="2.75rem" round="pill" />
          </div>
          <ResultsSkeleton />
        </div>
      </PageGrid>
    </PageTransition>
  );
}
