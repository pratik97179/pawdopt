export type SettingsState =
  | Readonly<{ status: "idle" }>
  | Readonly<{ status: "saved" }>
  | Readonly<{
      status: "invalid";
      message: string;
      fieldErrors: Readonly<Record<string, string>>;
    }>;

export const INITIAL_SETTINGS_STATE: SettingsState = { status: "idle" };
