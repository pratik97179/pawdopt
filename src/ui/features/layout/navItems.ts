import type { Mat } from "@/ui/system/foundations/tokens/tokens";
import type { StickerName } from "@/ui/system/primitives/Sticker/names";

type NavItem = Readonly<{ label: string; href: string }>;
export type StickerNavItem = NavItem & Readonly<{ sticker: StickerName }>;
export type TabItem = StickerNavItem & Readonly<{ tint: Mat }>;

export const topNavItems: readonly NavItem[] = [
  { label: "Discover", href: "/" },
  { label: "Pets", href: "/pets" },
  { label: "Map", href: "/map" },
];

export const tabItems: readonly TabItem[] = [
  { label: "Discover", href: "/", sticker: "curious", tint: "sage" },
  { label: "Pets", href: "/pets", sticker: "dog", tint: "butter" },
  { label: "Map", href: "/map", sticker: "place", tint: "sky" },
  { label: "Shortlist", href: "/shortlist", sticker: "heart", tint: "peach" },
];

/** The viewer's own places, kept in the drawer behind the "You" tab. */
export const yourItems: readonly StickerNavItem[] = [
  { label: "Messages", href: "/messages", sticker: "messages" },
  { label: "Applications", href: "/applications", sticker: "applications" },
  { label: "Profile", href: "/settings", sticker: "profile" },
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
