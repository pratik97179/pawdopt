import { latestCapturedMail } from "@/composition/container";

export const dynamic = "force-dynamic";

/**
 * Test-only: returns the latest captured mail for ?to=. 404 unless MAIL_DRIVER=capture.
 * @param request incoming request
 * @returns the mail as JSON, or 404
 */
export async function GET(request: Request): Promise<Response> {
  if (process.env.MAIL_DRIVER !== "capture") {
    return new Response(null, { status: 404 });
  }
  const to = new URL(request.url).searchParams.get("to");
  const mail = to ? await latestCapturedMail(to) : null;
  if (!mail) return Response.json({ error: "No mail" }, { status: 404 });
  return Response.json(mail);
}
