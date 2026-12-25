/**
 * Picks the connection string for the current target.
 * @param env environment holding the URLs; DB_TARGET=test selects the test branch
 * @returns the connection string
 */
export function databaseUrl(
  env: Record<string, string | undefined> = process.env,
): string {
  const name = env.DB_TARGET === "test" ? "TEST_DATABASE_URL" : "DATABASE_URL";
  const url = env[name];
  if (!url) throw new Error(`${name} is not set`);
  return url;
}
