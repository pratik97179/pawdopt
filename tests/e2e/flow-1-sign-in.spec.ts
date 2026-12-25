import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { latestMailLink } from "../support/mail";
import { signInAs, signInWithEmail, type TestRole } from "./fixtures/auth";

async function expectNoSeriousAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
}

const SEEDED_ROLE: Record<string, TestRole> = {
  desktop: "adopter",
  mobile: "foster",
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

test("the sixth link request for one email is refused and sends no email", async ({
  page,
}, testInfo) => {
  const email = `limit-${testInfo.project.name}-${Date.now()}@test.pawdopt.dev`;
  await page.goto("/sign-in");

  for (let i = 0; i < 5; i++) {
    await page.getByLabel("Email").fill(i % 2 ? email.toUpperCase() : email);
    await page.getByRole("button", { name: "Email me a sign-in link" }).click();
    await page.getByRole("button", { name: "Use a different email" }).click();
  }
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();

  await expect(
    page.getByText("Too many sign-in links. Try again in an hour."),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Check your inbox" }),
  ).toHaveCount(0);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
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

test("signed-in user opens the account menu and signs out", async ({
  page,
}, testInfo) => {
  const email = `menu-${testInfo.project.name}-${Date.now()}@test.pawdopt.dev`;
  await signInWithEmail(page, email, "/");
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);

  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "You" }).click();
    await page.getByRole("link", { name: "Settings" }).click();
    await expect(page).toHaveURL(/\/welcome/);
    return;
  }

  const trigger = page.getByRole("button", { name: "Account menu" });
  await trigger.click();
  const menu = page.getByRole("menu");
  await expect(menu).toContainText(email);
  await expect(menu.getByRole("menuitem", { name: "Settings" })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await menu.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
});

test("adopter sees Sign out on the settings page", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "mobile",
    "seeded adopter used on desktop elsewhere",
  );
  await signInAs(page, "adopter", "/");
  await page.getByRole("button", { name: "You" }).click();
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page).toHaveURL(/\/settings/);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
});

test("FLOW-1 happy path: new email signs in, gives a name, sees the account menu and signs out", async ({
  page,
}, testInfo) => {
  const project = testInfo.project.name;
  const email = `flow1-${project}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@test.pawdopt.dev`;

  await page.goto("/sign-in");
  await expectNoSeriousAxeViolations(page);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(
    page.getByRole("heading", { name: "Check your inbox" }),
  ).toBeVisible();
  await page.goto(await latestMailLink(page.request, email));

  await expect(page).toHaveURL(/\/$/);
  await page.goto("/welcome");
  await expectNoSeriousAxeViolations(page);
  await page.getByLabel("Your name").fill("Maya Rao");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expectNoSeriousAxeViolations(page);

  if (project === "mobile") {
    await page.getByRole("button", { name: "You" }).click();
    await page.getByRole("link", { name: "Settings" }).click();
    await expect(page).toHaveURL(/\/settings/);
    await page.getByRole("button", { name: "Sign out" }).click();
  } else {
    await page.getByRole("button", { name: "Account menu" }).click();
    await expect(page.getByRole("menu")).toContainText("Maya Rao");
    await page.getByRole("menuitem", { name: "Sign out" }).click();
  }
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
});

test("FLOW-1 error path: an already-used link shows the expired message on /sign-in", async ({
  page,
  browser,
}, testInfo) => {
  const email = `used-${testInfo.project.name}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@test.pawdopt.dev`;
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(
    page.getByRole("heading", { name: "Check your inbox" }),
  ).toBeVisible();
  const link = await latestMailLink(page.request, email);
  await page.goto(link);
  await expect(page).toHaveURL(/\/$/);

  const context = await browser.newContext(testInfo.project.use);
  const other = await context.newPage();
  await other.goto(link);
  await expect(other).toHaveURL(/\/sign-in\?error=Verification/);
  await expect(
    other.getByText("That link has expired. Send a new one."),
  ).toBeVisible();
  await expectNoSeriousAxeViolations(other);
  await context.close();
});
