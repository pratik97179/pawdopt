export type WelcomeState =
  | { status: "idle" }
  | {
      status: "invalid";
      message: string;
      fieldErrors: Readonly<Record<string, string>>;
    };

export const INITIAL_WELCOME_STATE: WelcomeState = { status: "idle" };
