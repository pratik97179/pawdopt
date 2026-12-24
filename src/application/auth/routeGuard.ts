import { safeNextPath } from "@/domain/user/NextPath";
import type { Actor } from "../Actor";

export type RouteDecision =
  { kind: "allow" } | { kind: "redirect"; to: string };

type RouteArea = "public" | "welcome" | "account" | "member";

const MEMBER_ROUTES = [
  /^\/shortlist(\/|$)/,
  /^\/profile\/adopter(\/|$)/,
  /^\/pets\/[^/]+\/apply(\/|$)/,
  /^\/applications(\/|$)/,
  /^\/messages(\/|$)/,
  /^\/notifications(\/|$)/,
];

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
 * Decides whether a request may proceed or must be redirected.
 * @param actor the signed-in user, or null for a guest
 * @param path requested path, with its query when there is one
 * @returns allow, or the path to redirect to
 */
export function decideRoute(actor: Actor | null, path: string): RouteDecision {
  const pathname = path.split("?")[0];
  const area = areaOf(pathname);
  if (area === "public") return ALLOW;

  if (!actor) return redirectWithNext("/sign-in", safeNextPath(path));
  if (actor.role === null) {
    return area === "welcome"
      ? ALLOW
      : redirectWithNext("/welcome", safeNextPath(path));
  }
  const allowed =
    area === "account" || (area === "member" && actor.role === "member");
  return allowed ? ALLOW : { kind: "redirect", to: "/" };
}
