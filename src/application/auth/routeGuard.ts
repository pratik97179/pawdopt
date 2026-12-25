import { safeNextPath } from "@/domain/user/NextPath";
import type { Actor } from "../Actor";

export type RouteDecision =
  { kind: "allow" } | { kind: "redirect"; to: string };

type RouteArea = "public" | "welcome" | "account" | "member";

const MEMBER_ROUTES = [
  /^\/shortlist(\/|$)/,
  /^\/profile\/adopter(\/|$)/,
  /^\/pets\/new(\/|$)/,
  /^\/pets\/[^/]+\/apply(\/|$)/,
  /^\/my-pets(\/|$)/,
  /^\/applications(\/|$)/,
  /^\/messages(\/|$)/,
  /^\/notifications(\/|$)/,
];

/** Pages a signed-in user may open before finishing /welcome. */
const OPEN_BEFORE_SETUP = /^\/(welcome|legal|dev)(\/|$)/;

const ALLOW: RouteDecision = { kind: "allow" };

/**
 * Classifies a path by who may open it.
 * @param pathname URL path without query
 * @returns the route area
 */
function areaOf(pathname: string): RouteArea {
  if (pathname === "/welcome") return "welcome";
  if (pathname === "/settings" || pathname.startsWith("/settings/")) {
    return "account";
  }
  return MEMBER_ROUTES.some((route) => route.test(pathname))
    ? "member"
    : "public";
}

/**
 * Builds a redirect that carries the requested path along as `next`.
 * @param base the page to send the user to
 * @param path the originally requested path and query
 */
function redirectWithNext(base: string, path: string): RouteDecision {
  return { kind: "redirect", to: `${base}?next=${encodeURIComponent(path)}` };
}

/**
 * Sends a user who has not finished setup to /welcome, keeping where they were headed.
 * @param path requested path and query
 * @returns allow for the few pages open before setup, else the redirect
 */
function decideBeforeSetup(path: string): RouteDecision {
  const [pathname, query] = path.split("?");
  if (OPEN_BEFORE_SETUP.test(pathname)) return ALLOW;
  const target =
    pathname === "/sign-in" ? new URLSearchParams(query).get("next") : path;
  return redirectWithNext("/welcome", safeNextPath(target));
}

/**
 * Decides whether a request may proceed or must be redirected.
 * @param actor the signed-in user, or null for a guest
 * @param path requested path, with its query when there is one
 * @returns allow, or the path to redirect to
 */
export function decideRoute(actor: Actor | null, path: string): RouteDecision {
  if (actor?.role === null) return decideBeforeSetup(path);

  const area = areaOf(path.split("?")[0]);
  if (area === "public") return ALLOW;

  if (!actor) return redirectWithNext("/sign-in", safeNextPath(path));
  const allowed =
    area === "account" || (area === "member" && actor.role === "member");
  return allowed ? ALLOW : { kind: "redirect", to: "/" };
}
