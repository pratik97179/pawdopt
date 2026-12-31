import { MapSkeleton } from "@/ui/features/map/MapSkeleton";
import { LoadingTransition } from "@/ui/system/foundations/motion/ViewTransition";

/** Map placeholder while the viewer's location and pets load. */
export default function Loading() {
  return (
    <LoadingTransition>
      <MapSkeleton />
    </LoadingTransition>
  );
}
