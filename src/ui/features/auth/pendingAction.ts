import { safeNextPath } from "@/domain/user/NextPath";

export const ACTION_PARAM = "action";

export type PendingAction = Readonly<{ path: string; action: string | null }>;

/**
 * Builds the `next` value that returns to a path and replays an action there.
 * @param path page the user was on
 * @param action name of the gated action, if any
 * @returns a same-site path carrying the action as a query parameter
 */
export function withPendingAction(path: string, action?: string): string {
  const safe = safeNextPath(path);
  if (!action) return safe;
  const url = new URL(safe, "http://pawdopt.local");
  url.searchParams.set(ACTION_PARAM, action);
  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Builds the sign-in URL for a gated action requested while signed out.
 * @param path page the user was on
 * @param action name of the gated action, if any
 */
export function signInUrlFor(path: string, action?: string): string {
  return `/sign-in?next=${encodeURIComponent(withPendingAction(path, action))}`;
}

/**
 * Splits a `next` value into its path and pending action.
 * @param next the `next` query value
 * @returns the path without the action parameter, and the action name or null
 */
export function parsePendingAction(
  next: string | null | undefined,
): PendingAction {
  const safe = safeNextPath(next);
  const url = new URL(safe, "http://pawdopt.local");
  const action = url.searchParams.get(ACTION_PARAM);
  url.searchParams.delete(ACTION_PARAM);
  return { path: `${url.pathname}${url.search}${url.hash}`, action };
}
