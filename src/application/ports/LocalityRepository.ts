export type Locality = Readonly<{
  id: string;
  name: string;
  lat: number;
  lng: number;
}>;

export interface LocalityRepository {
  /** Lists every locality sorted by name. */
  listAll(): Promise<readonly Locality[]>;
  /** Finds a locality by id; null when none exists. */
  findById(id: string): Promise<Locality | null>;
  /** Finds a locality by its name; null when none exists. */
  findByName(name: string): Promise<Locality | null>;
}
