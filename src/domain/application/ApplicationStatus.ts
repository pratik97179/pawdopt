export const OPEN_APPLICATION_STATUSES = [
  "submitted",
  "in_review",
  "visit_scheduled",
  "approved",
] as const;

export const APPLICATION_STATUSES = [
  ...OPEN_APPLICATION_STATUSES,
  "adopted",
  "declined",
  "withdrawn",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
