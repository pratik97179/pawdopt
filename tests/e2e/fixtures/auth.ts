import type { Page } from "@playwright/test";
import { clearRateLimits } from "../global-setup";
import { latestMailLink } from "../../support/mail";

export const TEST_EMAILS = {
  adopter: "adopter@test.pawdopt.dev",
  newAdopter: "new-adopter@test.pawdopt.dev",
  staff: "staff@test.pawdopt.dev",
  pending: "pending@test.pawdopt.dev",
} as const;

export type TestRole = keyof typeof TEST_EMAILS;

/**
 * Signs in an address by requesting a magic link and following it.
 * @param page Playwright page; its context keeps the session cookie
 * @param email address to sign in; a new address creates a user without a role
 * @param next path to land on after sign-in
 */
export async function signInWithEmail(
  page: Page,
  email: string,
  next = "/",
): Promise<void> {
  await clearRateLimits();
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await page.getByRole("heading", { name: "Check your inbox" }).waitFor();
  const link = await latestMailLink(page.request, email);
  await page.goto(link);
}

/**
 * Signs a seeded test user in.
 * @param page Playwright page; its context keeps the session cookie
 * @param role which seeded account to use
 * @param next path to land on after sign-in
 */
export async function signInAs(
  page: Page,
  role: TestRole,
  next = "/",
): Promise<void> {
  await signInWithEmail(page, TEST_EMAILS[role], next);
}
