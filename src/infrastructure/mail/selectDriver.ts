export type MailDriver = "resend" | "console" | "capture";

const DRIVERS: readonly string[] = ["resend", "console", "capture"];

/**
 * Chooses the mail driver: MAIL_DRIVER when valid, else resend if a key exists, else console.
 * @param env environment variables
 * @returns the driver name
 */
export function selectMailDriver(
  env: Record<string, string | undefined> = process.env,
): MailDriver {
  const named = env.MAIL_DRIVER;
  if (named && DRIVERS.includes(named)) return named as MailDriver;
  return env.RESEND_API_KEY ? "resend" : "console";
}
