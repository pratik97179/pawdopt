/**
 * Finds the start of the fixed window containing a moment.
 * @param now the moment being counted
 * @param windowSeconds window length
 * @returns the window's first instant
 */
export function windowStart(now: Date, windowSeconds: number): Date {
  const length = windowSeconds * 1000;
  return new Date(Math.floor(now.getTime() / length) * length);
}

/**
 * Builds the copy shown when a limit is hit.
 * @param what the limited thing, such as "sign-in links"
 * @param retry when to try again, such as "an hour"
 * @returns the user-facing message
 */
export function tooManyMessage(what: string, retry: string): string {
  return `Too many ${what}. Try again in ${retry}.`;
}
