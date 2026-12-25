import { readProfilePhoto } from "@/composition/user";
import { webpResponse } from "../../webpResponse";

/**
 * Serves photos uploaded since the build; Next only serves `public` files
 * that were there when it started.
 * @returns the photo, or 404
 */
export async function GET(
  _request: Request,
  { params }: Readonly<{ params: Promise<{ file: string }> }>,
) {
  const key = (await params).file.replace(/\.webp$/, "");
  return webpResponse(await readProfilePhoto(key));
}
