export interface DismissalRepository {
  /**
   * Hides a pet from an adopter until the given time, replacing any earlier dismissal.
   * @param userId the adopter
   * @param petId the pet to hide
   * @param until when the pet may reappear
   * @returns false when the pet does not exist
   */
  dismiss(userId: string, petId: string, until: Date): Promise<boolean>;
  /**
   * Lists pets an adopter has dismissed that are still hidden.
   * @param userId the adopter
   * @param now the current time
   * @returns pet ids whose dismissal has not expired
   */
  activePetIds(userId: string, now: Date): Promise<readonly string[]>;
}
