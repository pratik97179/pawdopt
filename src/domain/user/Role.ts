export const USER_ROLES = ["adopter", "shelter_staff", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];
