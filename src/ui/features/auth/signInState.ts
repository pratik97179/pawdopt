export type SignInState =
  | { status: "idle" }
  | { status: "invalid"; message: string }
  | { status: "limited"; message: string }
  | { status: "failed" }
  | { status: "sent"; email: string };

export const INITIAL_SIGN_IN_STATE: SignInState = { status: "idle" };
