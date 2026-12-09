import type { APIRequestContext } from "@playwright/test";

export type CapturedMail = {
  subject: string;
  html: string;
  text: string;
  links: string[];
};

/**
 * Reads the latest captured mail for an address, polling until it arrives.
 * @param request Playwright request context bound to the app's base URL
 * @param to recipient address
 * @param timeoutMs how long to wait
 * @returns the mail, or throws when none arrives in time
 */
export async function latestMail(
  request: APIRequestContext,
  to: string,
  timeoutMs = 10_000,
): Promise<CapturedMail> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const response = await request.get(
      `/api/test/mail?to=${encodeURIComponent(to)}`,
    );
    if (response.ok()) return (await response.json()) as CapturedMail;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`No mail arrived for ${to}`);
}

/**
 * Reads the last link of the latest mail for an address.
 * @param request Playwright request context
 * @param to recipient address
 * @returns the link
 */
export async function latestMailLink(
  request: APIRequestContext,
  to: string,
): Promise<string> {
  const { links } = await latestMail(request, to);
  return links[links.length - 1];
}
