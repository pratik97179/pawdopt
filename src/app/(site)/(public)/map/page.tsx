import type { Metadata } from "next";
import { listPetAreas } from "@/composition/petAreas";
import { PetMap } from "@/ui/features/map/PetMap";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { saveLocation } from "../locationActions";
import { viewerLocation } from "../viewer";

export const metadata: Metadata = { title: "Map" };

/** Waiting pets, vets and pet stores around the viewer's location, on a full-screen map. */
export default async function MapPage() {
  const [location, areas] = await Promise.all([
    viewerLocation(),
    listPetAreas(),
  ]);
  return (
    <PageTransition>
      <PetMap location={location} areas={areas} save={saveLocation} />
    </PageTransition>
  );
}
