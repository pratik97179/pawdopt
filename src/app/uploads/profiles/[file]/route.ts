import { readProfilePhoto } from "@/composition/user";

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
  const photo = await readProfilePhoto(key);
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
