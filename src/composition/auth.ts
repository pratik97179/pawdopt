import { cache } from "react";
import { getActor as readActor } from "@/infrastructure/auth/actor";
import { auth } from "@/infrastructure/auth/auth";

export { auth, handlers, signIn, signOut } from "@/infrastructure/auth/auth";

/** The signed-in user's session, read once per page however many parts ask. */
export const getSession = cache(() => auth());

/** The acting user, or null for a guest, from the same one read. */
export const getActor = cache(() => readActor(getSession));
