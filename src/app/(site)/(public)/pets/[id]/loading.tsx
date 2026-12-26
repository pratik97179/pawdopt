import { PetStageSkeleton } from "@/ui/features/pet-profile/PetStageSkeleton";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

/** The pet's page, drawn and waiting for the pet. */
export default function Loading() {
  return (
    <PageTransition>
      <PetStageSkeleton />
    </PageTransition>
  );
}
