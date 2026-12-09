import { neon } from "@neondatabase/serverless";
import { existsSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

/**
 * Runs `select 1` against one configured database.
 * @param name environment variable holding the URL
 * @returns whether it answered; the URL is never printed
 */
async function check(name) {
  const url = process.env[name];
  if (!url) {
    console.log(`${name}: missing`);
    return false;
  }
  try {
    await neon(url)`select 1`;
    console.log(`${name}: ok`);
    return true;
  } catch (error) {
    // Driver messages can quote the connection string, so only the type is shown.
    console.log(`${name}: failed (${error.name})`);
    return false;
  }
}

const results = [await check("DATABASE_URL"), await check("TEST_DATABASE_URL")];
process.exitCode = results.every(Boolean) ? 0 : 1;
