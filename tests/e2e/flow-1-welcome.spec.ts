import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { signInWithEmail } from "./fixtures/auth";

const freshEmail = (project: string) =>
  `welcome-${project}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@test.pawdopt.dev`;

async function signInWithRole(
  page: Page,
  project: string,
  role: "adopter" | "shelter",
) {
  await signInNewUser(page, project, "/");
  await page.goto("/welcome");
  await page.getByLabel("Your name").fill("Test User");
  await page
    .getByRole("radio", {
      name: role === "adopter" ? /I want to adopt/ : /I work at a shelter/,
    })
    .click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL(role === "adopter" ? /\/$/ : /\/shelter\/register$/);
}

async function signInNewUser(page: Page, project: string, next: string) {
  await signInWithEmail(page, freshEmail(project), next);
}

test("a new user is sent to /welcome, picks adopter and lands on next", async ({
  page,
}, testInfo) => {
  await signInNewUser(page, testInfo.project.name, "/shortlist");
  await expect(page).toHaveURL(/\/welcome\?next=%2Fshortlist$/);

  await expect(
    page.getByRole("radio", { name: /I want to adopt/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("radio", { name: /I work at a shelter/ }),
  ).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);

  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Choose how you'll use Pawdopt.")).toBeVisible();
  await page.getByLabel("Your name").fill("Maya Rao");
  await page.getByRole("radio", { name: /I want to adopt/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page).toHaveURL(/\/shortlist$/);
  await page.goto("/welcome");
  await expect(page).toHaveURL(/\/$/);
});

test("choosing shelter lands on /shelter/register", async ({
  page,
}, testInfo) => {
  await signInNewUser(page, testInfo.project.name, "/");
  await page.goto("/welcome?next=%2Fpets");
  await page.getByRole("radio", { name: /I work at a shelter/ }).click();
  await page.getByLabel("Your name").fill("Ravi Menon");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page).toHaveURL(/\/shelter\/register$/);
  await expect(
    page.getByRole("heading", { name: "Register your shelter" }),
  ).toBeVisible();
});

test("a guest is sent to sign-in with next, and roles are kept in their area", async ({
  page,
}, testInfo) => {
  await page.goto("/shortlist");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fshortlist$/);
  await page.goto("/shelter/pets");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fshelter%2Fpets$/);

  await signInWithRole(page, testInfo.project.name, "adopter");
  await page.goto("/shelter/register");
  await expect(page).toHaveURL(/\/$/);
});

test("shelter staff are sent from adopter routes to /shelter", async ({
  page,
}, testInfo) => {
  await signInWithRole(page, testInfo.project.name, "shelter");
  await page.goto("/applications");
  await expect(page).toHaveURL(/\/shelter$/);
});
