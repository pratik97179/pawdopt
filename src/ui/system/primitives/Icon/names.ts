export const navigationNames = [
  "home",
  "search",
  "grid",
  "arrow-right",
  "arrow-up",
  "chevron-left",
  "chevron-right",
  "chevron-down",
  "map",
  "pin",
  "user",
  "bell",
  "message",
  "inbox",
] as const;

export const actionNames = [
  "heart",
  "x",
  "undo",
  "share",
  "plus",
  "more",
  "edit",
  "trash",
  "upload",
  "camera",
  "filter",
  "log-out",
  "settings",
  "eye",
  "eye-off",
  "doc",
  "calendar",
  "clock",
] as const;

export const petNames = [
  "dog",
  "cat",
  "paw",
  "senior",
  "kids",
  "flat",
  "moon",
  "bolt",
  "syringe",
  "leaf",
  "sprout",
  "sun",
  "shelter",
  "vet",
  "store",
] as const;

export const statusNames = [
  "check",
  "shield-check",
  "warning",
  "info",
] as const;

export const iconNames = [
  ...navigationNames,
  ...actionNames,
  ...petNames,
  ...statusNames,
] as const;

export type NavigationIconName = (typeof navigationNames)[number];
export type ActionIconName = (typeof actionNames)[number];
export type PetIconName = (typeof petNames)[number];
export type StatusIconName = (typeof statusNames)[number];
export type IconName = (typeof iconNames)[number];
