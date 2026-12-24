import { AuthSkeleton } from "@/ui/features/auth/AuthSkeleton";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

/** Placeholder for the sign-in and welcome pages. */
export default function Loading() {
  return (
    <PageTransition>
      <PageGrid>
        <AuthSkeleton />
      </PageGrid>
    </PageTransition>
  );
}
