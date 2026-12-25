/**
 * Answers a request for an uploaded photo. Uploads never change under the
 * same name, so browsers may keep them for good. Shared caches ask again each
 * day, so a deleted photo does not stay up.
 * @param photo the WebP bytes, or null when there is no such photo
 * @returns the photo, or 404
 */
export function webpResponse(photo: Uint8Array | null) {
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, s-maxage=86400, immutable",
    },
  });
}
