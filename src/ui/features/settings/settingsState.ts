export type SettingsState =
  | Readonly<{ status: "idle" }>
  | Readonly<{ status: "saved" }>
  | Readonly<{
      status: "invalid";
      message: string;
      fieldErrors: Readonly<Record<string, string>>;
    }>;

export const INITIAL_SETTINGS_STATE: SettingsState = { status: "idle" };

/** The photo's new address (none once removed), or why it was refused. */
export type PhotoResult =
  | Readonly<{ ok: true; src?: string }>
  | Readonly<{ ok: false; message: string }>;

export type HomeResult =
  | Readonly<{ ok: true }>
  | Readonly<{ ok: false; message: string }>;
