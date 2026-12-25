export interface ShortlistRepository {
  /**
   * Hearts a pet for an adopter; hearting it again makes it the newest.
   * @param userId the adopter
   * @param petId the pet to keep
   * @returns false when the pet does not exist
   */
  add(userId: string, petId: string): Promise<boolean>;
  /**
   * Takes a pet off an adopter's shortlist, if it is on it.
   * @param userId the adopter
   * @param petId the pet to let go
   */
  remove(userId: string, petId: string): Promise<void>;
  /**
   * Lists the pets an adopter has hearted.
   * @param userId the adopter
   * @returns pet ids, first hearted first
   */
  petIds(userId: string): Promise<readonly string[]>;
}
