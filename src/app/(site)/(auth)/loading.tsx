import { PageGrid } from "@/ui/features/layout/PageGrid";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { Stack } from "@/ui/system/primitives/Stack/Stack";

/** Placeholder for the sign-in, welcome and settings pages. */
export default function Loading() {
  return (
    <PageTransition>
      <PageGrid>
        <div role="status" aria-label="Loading">
          <Stack>
            <Placeholder width="min(16rem, 70%)" height="2.75rem" />
            <Placeholder width="min(24rem, 100%)" />
            <Placeholder width="min(24rem, 100%)" height="3rem" round="pill" />
          </Stack>
        </div>
      </PageGrid>
    </PageTransition>
  );
}
