import type { Metadata } from "next";
import { listMapShelters } from "@/composition/shelters";
import { PetMap } from "@/ui/features/map/PetMap";
import { saveLocation } from "../locationActions";
import { viewerLocation } from "../viewer";

export const metadata: Metadata = { title: "Map" };

/** Shelters, vets and pet stores around the viewer's location, on a full-screen map. */
export default async function MapPage() {
  const [location, shelters] = await Promise.all([
    viewerLocation(),
    listMapShelters(),
  ]);
  return <PetMap location={location} shelters={shelters} save={saveLocation} />;
}
