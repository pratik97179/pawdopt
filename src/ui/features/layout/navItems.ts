import type { IconName } from "@/ui/system/primitives/Icon/names";

export type NavItem = Readonly<{ label: string; href: string; icon: IconName }>;

export const topNavItems: readonly NavItem[] = [
  { label: "Discover", href: "/", icon: "search" },
  { label: "Pets", href: "/pets", icon: "paw" },
  { label: "Shelters", href: "/shelters", icon: "pin" },
];

export const tabBarItems: readonly NavItem[] = [
  { label: "Discover", href: "/", icon: "search" },
  { label: "Shortlist", href: "/shortlist", icon: "heart" },
  { label: "Applications", href: "/applications", icon: "doc" },
  { label: "Messages", href: "/messages", icon: "message" },
  { label: "Profile", href: "/settings", icon: "user" },
];

/**
 * Whether a nav item owns the current path.
 * @param pathname Current URL path.
 * @param href Item target; "/" matches only the home path.
 */
export function isActivePath(pathname: string, href: string): boolean {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}
