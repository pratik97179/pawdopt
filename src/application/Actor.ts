import type { UserRole } from "@/domain/user/Role";

/** The signed-in user a use case acts for. */
export type Actor = { userId: string; role: UserRole | null };
