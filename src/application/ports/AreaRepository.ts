export type Area = Readonly<{ id: string; name: string }>;

export interface AreaRepository {
  /** Every neighbourhood a member can pick, by name. */
  all(): Promise<readonly Area[]>;
}
