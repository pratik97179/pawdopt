import type { FileStore } from "./FileStore";
import { LocalFiles } from "./LocalFiles";
import { R2Files } from "./R2Files";

type Env = Record<string, string | undefined>;

/** Reads a setting that must be there. */
function required(env: Env, name: string): string {
  const value = env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

/**
 * Opens the place uploads are kept: Cloudflare R2 when STORAGE_DRIVER is "r2", else a folder.
 * @param env environment variables
 * @returns the file store
 */
export function openFiles(env: Env = process.env): FileStore {
  if (env.STORAGE_DRIVER !== "r2") {
    return new LocalFiles(env.UPLOAD_DIR || "public/uploads");
  }
  const account = required(env, "R2_ACCOUNT_ID");
  const bucket = required(env, "R2_BUCKET");
  return new R2Files({
    url: `https://${account}.r2.cloudflarestorage.com/${bucket}`,
    accessKeyId: required(env, "R2_ACCESS_KEY_ID"),
    secretAccessKey: required(env, "R2_SECRET_ACCESS_KEY"),
  });
}
