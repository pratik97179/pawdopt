import { PageGrid } from "@/ui/features/layout/PageGrid";
import { GallerySkeleton } from "@/ui/pets/Gallery/GallerySkeleton";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./page.module.css";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

/** Profile placeholder shaped like the page while the pet loads. */
export default function Loading() {
  return (
    <PageTransition>
      <div className={styles.page} role="status" aria-label="Loading pet">
        <PageGrid>
          <div className={styles.loadingHead}>
            <Placeholder width="10rem" height="0.875rem" />
            <Placeholder width="min(22rem, 70%)" height="2.75rem" />
            <Placeholder width="14rem" height="1rem" />
            <GallerySkeleton />
          </div>
        </PageGrid>
        <div className={styles.body}>
          <PageGrid layout="7/5">
            <div className={styles.loadingHead}>
              <Placeholder width="40%" height="1.5rem" />
              <Placeholder height="1rem" />
              <Placeholder height="1rem" />
              <Placeholder width="70%" height="1rem" />
            </div>
            <div className={styles.side}>
              <Placeholder height="14rem" />
            </div>
          </PageGrid>
        </div>
      </div>
    </PageTransition>
  );
}
