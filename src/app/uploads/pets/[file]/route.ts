import { readPetPhoto } from "@/composition/listing";
import { webpResponse } from "../../webpResponse";

/**
 * Serves pet photos uploaded since the build; Next only serves `public`
 * files that were there when it started.
 * @returns the photo, or 404
 */
export async function GET(
  _request: Request,
  { params }: Readonly<{ params: Promise<{ file: string }> }>,
) {
  return webpResponse(await readPetPhoto((await params).file));
}
