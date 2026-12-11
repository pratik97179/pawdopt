import { cache } from "react";
import { getPetProfile } from "@/composition/discovery";
import { viewerSelection } from "../../viewer";

/** The profile for the signed-in or guest viewer, loaded once per request. */
export const loadPet = cache(async (id: string) =>
  getPetProfile({ petId: id }, await viewerSelection()),
);
