import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { Skeleton } from "@/ui/design-system/primitives/Skeleton";
import styles from "./page.module.css";

/** Profile placeholder shaped like the page while the pet loads. */
export default function Loading() {
  return (
    <div className={styles.page} role="status" aria-label="Loading pet">
      <PageGrid>
        <div className={styles.loadingHead}>
          <Skeleton width="10rem" height="0.875rem" />
          <Skeleton width="min(22rem, 70%)" height="2.75rem" />
          <Skeleton width="14rem" height="1rem" />
          <Skeleton height="clamp(22rem, 40vw, 34rem)" />
        </div>
      </PageGrid>
      <div className={styles.body}>
        <PageGrid layout="7/5">
          <div className={styles.loadingHead}>
            <Skeleton width="40%" height="1.5rem" />
            <Skeleton height="1rem" />
            <Skeleton height="1rem" />
            <Skeleton width="70%" height="1rem" />
          </div>
          <div className={styles.side}>
            <Skeleton height="14rem" />
          </div>
        </PageGrid>
      </div>
    </div>
  );
}
