import type { DefaultSession } from "next-auth";
import type { UserRole } from "@/domain/user/Role";

declare module "next-auth" {
  interface Session {
    user: { id: string; role: UserRole | null; photoKey: string | null } & DefaultSession["user"];
  }
  interface User {
    role?: UserRole | null;
    photoKey?: string | null;
  }
}
