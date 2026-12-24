import { MapSkeleton } from "@/ui/features/map/MapSkeleton";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

/** Map placeholder while the viewer's location and pets load. */
export default function Loading() {
  return (
    <PageTransition>
      <MapSkeleton />
    </PageTransition>
  );
}
