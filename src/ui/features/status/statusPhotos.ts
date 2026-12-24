import type { EmptyPhoto } from "@/ui/system/compositions/EmptyState/EmptyState";

const seed = (id: string, alt: string): EmptyPhoto => ({
  src: `/seed/${id}-800.webp`,
  alt,
});

/** The pet that fronts each empty or error page. */
export const statusPhotos = {
  lost: seed("1518717758536-85ae29035b6d", "A brown dog licking its nose"),
  left: seed("1530281700549-e82e7bf110d6", "A dog running along a beach"),
  broken: seed("1517849845537-4d257902454a", "A pug looking up, unimpressed"),
  shortlist: seed("1548199973-03cce0bbc87b", "Two dogs running side by side"),
  applications: seed(
    "1552053831-71594a27632d",
    "A golden retriever holding a flower in its mouth",
  ),
  messages: seed("1537151608828-ea2b11777ee8", "A corgi puppy, all ears"),
  noMatch: seed("1574158622682-e40e69881006", "A tabby cat looking away"),
} as const;

export type StatusPhoto = keyof typeof statusPhotos;
