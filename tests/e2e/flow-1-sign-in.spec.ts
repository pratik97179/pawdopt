import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { latestMailLink } from "../support/mail";
import { signInAs, type TestRole } from "./fixtures/auth";

const SEEDED_ROLE: Record<string, TestRole> = {
  desktop: "adopter",
  mobile: "staff",
};

test("sign-in page offers Google and an email link, with no serious axe violations", async ({
  page,
}) => {
  await page.goto("/sign-in");

  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByText("Apple")).toHaveCount(0);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
});

test("an invalid email shows the inline message", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();

  await expect(
    page.getByText("Enter an email like name@example.com"),
  ).toBeVisible();
});

test("emailed link signs in once, then reads as expired", async ({
  page,
}, testInfo) => {
  const email = `e2e-${testInfo.project.name}-${Date.now()}@test.pawdopt.dev`;
  await page.goto("/sign-in?next=%2Fpets");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();

  await expect(
    page.getByRole("heading", { name: "Check your inbox" }),
  ).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();
  await page.getByRole("button", { name: "Use a different email" }).click();
  await expect(page.getByLabel("Email")).toBeVisible();

  const link = await latestMailLink(page.request, email);
  await page.goto(link);
  await expect(page).toHaveURL(/\/pets$/);

  const second = await page.context().browser()!.newContext();
  const other = await second.newPage();
  await other.goto(link);
  await expect(other).toHaveURL(/\/sign-in\?error=Verification/);
  await expect(
    other.getByText("That link has expired. Send a new one."),
  ).toBeVisible();
  await second.close();
});

test("signInAs signs a seeded user in", async ({ page }, testInfo) => {
  await signInAs(page, SEEDED_ROLE[testInfo.project.name]);

  await expect(page).toHaveURL(/\/$/);
  const session = await page.request.get("/api/auth/session");
  expect((await session.json()).user.email).toContain("@test.pawdopt.dev");
});

test("Continue with Google posts to the Google sign-in route and redirects to Google", async ({
  page,
}) => {
  await page.goto("/sign-in");
  await page.route("https://accounts.google.com/**", (route) =>
    route.fulfill({ status: 200, body: "google" }),
  );

  const post = page.waitForRequest(
    (r) => r.method() === "POST" && r.url().includes("/api/auth/signin/google"),
  );
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await post;

  await page.waitForURL(/accounts\.google\.com/);
  expect(new URL(page.url()).searchParams.get("redirect_uri")).toMatch(
    /\/api\/auth\/callback\/google$/,
  );
});

test("a cancelled Google sign-in returns to /sign-in without an error toast", async ({
  page,
}) => {
  await page.goto("/sign-in?error=AccessDenied");

  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();
  await expect(page.getByText("That link has expired")).toHaveCount(0);
  await expect(page.getByText("We couldn't send the link")).toHaveCount(0);
});
