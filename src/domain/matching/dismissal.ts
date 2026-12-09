export const DISMISS_DAYS = 30;
const MS_PER_DAY = 86_400_000;

/**
 * Works out when a dismissed pet may show again.
 * @param now the current time
 * @returns now plus the dismissal period
 */
export function dismissedUntil(now: Date): Date {
  return new Date(now.getTime() + DISMISS_DAYS * MS_PER_DAY);
}
