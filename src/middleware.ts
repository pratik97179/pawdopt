import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/composition/auth";
import { decideRoute } from "@/application/auth/routeGuard";

/**
 * Applies the role-based route guard to every page request.
 * @param request incoming request
 * @returns the pass-through response or a redirect
 */
export async function middleware(request: NextRequest) {
  const user = (await auth())?.user;
  const actor = user?.id ? { userId: user.id, role: user.role ?? null } : null;
  const { pathname, search } = request.nextUrl;
  const decision = decideRoute(actor, `${pathname}${search}`);
  if (decision.kind === "allow") return NextResponse.next();
  return NextResponse.redirect(new URL(decision.to, request.nextUrl.origin));
}

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!api|_next/static|_next/image|icon.svg|seed|uploads).*)"],
};
