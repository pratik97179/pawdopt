import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Collects console and page errors raised after this call. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

/** Serious and critical axe violations on the current page. */
async function seriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.filter((v) =>
    ["serious", "critical"].includes(v.impact ?? ""),
  );
}

test("home renders the app shell without errors", async ({ page }) => {
  const errors = watchErrors(page);

  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: "Find a pet that fits your home" }),
  ).toBeVisible();
  const compact = (page.viewportSize()?.width ?? 0) < 760;
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link"),
  ).toHaveText(
    compact
      ? ["Discover", "Shortlist", "Applications", "Messages", "Profile"]
      : ["Discover", "Pets", "Shelters"],
  );
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test("design system gallery shows every token group", async ({ page }) => {
  const errors = watchErrors(page);

  const response = await page.goto("/dev/design-system");

  expect(response?.status()).toBe(200);
  for (const name of [
    "Colour",
    "Type",
    "Space",
    "Radius",
    "Shadow",
    "Motion",
  ]) {
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  }
  const muted = page.getByRole("listitem").filter({
    has: page.getByText("color-text-muted", { exact: true }),
  });
  await expect(muted).toContainText("#7A716A");
  await expect(muted).toContainText("4.51:1 on page");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(251, 248, 244)",
  );
  expect(await seriousViolations(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test("design system gallery lists every icon", async ({ page }) => {
  const errors = watchErrors(page);

  await page.goto("/dev/design-system#icons");

  const section = page.getByRole("region", { name: "Icons" });
  await expect(section).toBeVisible();
  for (const name of ["search", "heart", "eye-off", "senior", "info"]) {
    await expect(section.getByText(name, { exact: true })).toBeVisible();
  }
  await expect(section.getByRole("listitem")).toHaveCount(47);
  expect(await seriousViolations(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test("design system gallery shows the primitives in every state", async ({
  page,
}) => {
  const errors = watchErrors(page);

  await page.goto("/dev/design-system#primitives");

  const section = page.getByRole("region", { name: "Primitives" });
  await expect(section).toBeVisible();
  const loading = section.getByRole("button", { name: "loading" }).first();
  await expect(loading).toHaveAttribute("aria-busy", "true");
  await expect(
    section.getByRole("button", { name: "disabled" }).first(),
  ).toBeDisabled();
  await expect(section.getByRole("link", { name: "As link" })).toBeVisible();
  await expect(section.getByText("+2")).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test("design system gallery shows the form primitives", async ({ page }) => {
  const errors = watchErrors(page);

  await page.goto("/dev/design-system#forms");

  const section = page.getByRole("region", { name: "Forms" });
  await expect(section).toBeVisible();
  const area = section.getByLabel("About your home", { exact: true });
  await area.fill("A flat with a garden");
  await expect(section.getByText("20 / 500").first()).toBeVisible();
  await expect(section.getByLabel("Email", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await section.getByRole("switch", { name: "Email updates" }).check();
  await expect(
    section.getByRole("switch", { name: "Email updates" }),
  ).toHaveAttribute("aria-checked", "true");
  const status = section
    .getByRole("radiogroup", { name: "Application status" })
    .getByRole("radio", { name: "New" });
  await status.focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    section
      .getByRole("radiogroup", { name: "Application status" })
      .getByRole("radio", { name: "In review" }),
  ).toHaveAttribute("aria-checked", "true");
  expect(await seriousViolations(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test("design system feedback section opens overlays and toasts", async ({
  page,
}) => {
  const errors = watchErrors(page);

  await page.goto("/dev/design-system#feedback");

  const section = page.getByRole("region", { name: "Feedback" });
  await expect(section).toBeVisible();
  await expect(
    section.getByRole("meter", { name: "Energy, 3 of 5" }),
  ).toHaveAttribute("aria-valuenow", "3");

  await section.getByRole("button", { name: "Show toast with undo" }).click();
  await expect(
    page.getByRole("button", { name: "Undo", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Undo", exact: true }).click();

  const open = section.getByRole("button", { name: "Open confirm dialog" });
  await open.click();
  const dialog = page.getByRole("dialog", {
    name: "Withdraw this application?",
  });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();

  await section.getByRole("button", { name: "Open sheet" }).click();
  await expect(page.getByRole("dialog", { name: "Filters" })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Filters" })).toBeHidden();
  expect(errors).toEqual([]);
});

test("skip link is the first focus stop and tab bar replaces links on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");

  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await expect(page.getByRole("link", { name: "Shortlist" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Pets" })).toBeHidden();
});

test("unknown pages show the not-found notice in the shell", async ({
  page,
}) => {
  const errors = watchErrors(page);

  const response = await page.goto("/no-such-page");

  expect(response?.status()).toBe(404);
  await expect(page.getByText("We sniffed everywhere. That page isn't here.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Back to Discover" }),
  ).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  expect(errors.filter((e) => !e.includes("404"))).toEqual([]);
});
