/** A neighbourhood with pets waiting. Owners are never placed more precisely. */
export type PetArea = Readonly<{
  id: string;
  name: string;
  lat: number;
  lng: number;
  petCount: number;
  /** A few of its available pets' photos, newest first. */
  photos: readonly Readonly<{ pathBase: string; alt: string }>[];
}>;

export interface PetAreaRepository {
  /** Every neighbourhood with at least one available pet, for the map. */
  findForMap(): Promise<readonly PetArea[]>;
}
