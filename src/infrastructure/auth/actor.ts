import type { Actor } from "@/application/Actor";
import { auth } from "./auth";

/**
 * Maps the current session to the acting user.
 * @returns the actor, or null for a guest
 */
export async function getActor(): Promise<Actor | null> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return null;
  return { userId: user.id, role: user.role ?? null };
}
