export type MapShelter = Readonly<{
  id: string;
  name: string;
  lat: number;
  lng: number;
  area: string;
  about: string;
  /** False while Pawdopt has not verified it; its pets stay hidden till then. */
  verified: boolean;
  petCount: number;
  /** A few of its available pets' photos, newest first. */
  photos: readonly Readonly<{ pathBase: string; alt: string }>[];
}>;

export interface ShelterRepository {
  /** Every shelter on Pawdopt that is not suspended, for the map. */
  findForMap(): Promise<readonly MapShelter[]>;
}
