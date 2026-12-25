import { PageGrid } from "@/ui/features/layout/PageGrid";
import { GallerySkeleton } from "@/ui/pets/Gallery/GallerySkeleton";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import {
  ApplySkeleton,
  ProfileSkeleton,
} from "@/ui/features/pet-profile/ProfileSkeleton";
import styles from "./page.module.css";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

/** Profile placeholder shaped like the page while the pet loads. */
export default function Loading() {
  return (
    <PageTransition>
      <div className={styles.page} role="status" aria-label="Loading pet">
        <PageGrid>
          <div>
            <div className={styles.loadingHead}>
              <Placeholder width="10rem" height="1.25rem" />
              <Placeholder width="min(22rem, 70%)" height="3.25rem" />
              <Placeholder width="14rem" height="2rem" />
            </div>
            <GallerySkeleton />
          </div>
        </PageGrid>
        <div className={styles.body}>
          <PageGrid layout="7/5">
            <ProfileSkeleton />
            <div className={styles.side}>
              <ApplySkeleton />
            </div>
          </PageGrid>
        </div>
      </div>
    </PageTransition>
  );
}
