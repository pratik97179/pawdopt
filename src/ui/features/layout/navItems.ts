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

/** The jingle of the viewer's name tag. */
export const TAG_BELLS = "/sounds/tag-bells.mp3";

/** What belongs to the viewer's account: on the name badge, and behind the "You" tab. */
export const accountItems: readonly StickerNavItem[] = [
  { label: "List a pet", href: "/pets/new", sticker: "list" },
  { label: "My pets", href: "/my-pets", sticker: "dog" },
  { label: "Settings", href: "/settings", sticker: "settings" },
];

/** The viewer's own places, kept in the drawer behind the "You" tab. */
export const yourItems: readonly StickerNavItem[] = [
  { label: "Messages", href: "/messages", sticker: "messages" },
  { label: "Applications", href: "/applications", sticker: "applications" },
  ...accountItems,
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
