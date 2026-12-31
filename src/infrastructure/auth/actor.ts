import type { Actor } from "@/application/Actor";
import type { Session } from "next-auth";

/**
 * Maps the current session to the acting user.
 * @param readSession loads the current session
 * @returns the actor, or null for a guest
 */
export async function getActor(
  readSession: () => Promise<Session | null>,
): Promise<Actor | null> {
  const session = await readSession();
  const user = session?.user;
  if (!user?.id) return null;
  return { userId: user.id, role: user.role ?? null };
}
