import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const countText = (page: Page) =>
  page.getByRole("status").filter({ hasText: /^\d+ pets?$/ });

const open = async (page: Page, url: string) => {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
};

/** Retries a click until its effect shows, since the page may not be hydrated yet. */
const clickUntil = (action: () => Promise<void>, effect: () => Promise<void>) =>
  expect(async () => {
    await action();
    await effect();
  }).toPass({ timeout: 20_000 });

const total = async (page: Page) =>
  Number((await countText(page).innerText()).match(/^\d+/)?.[0]);

test("a visitor browses every pet and filters are kept in the URL", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, "/pets");
  await expect(
    page.getByRole("heading", { name: "Every pet looking for a home" }),
  ).toBeVisible();
  await expect(countText(page)).toBeVisible();
  const all = await total(page);
  expect(all).toBeGreaterThan(0);
  const tile = page.getByRole("button", { name: / \d+ days$/ }).first();
  const card = page.getByRole("dialog");
  await clickUntil(
    () => tile.click(),
    () => expect(card).toBeVisible({ timeout: 2000 }),
  );
  await expect(card.getByRole("link", { name: /'s profile$/ })).toHaveAttribute(
    "href",
    /^\/pets\/.+/,
  );
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await expect(tile).toBeFocused();

  const cats = page.getByRole("radio", { name: "Cats" });
  await clickUntil(
    () => cats.click(),
    () => expect(page).toHaveURL(/species=cat/, { timeout: 2000 }),
  );
  await expect.poll(() => total(page)).toBeLessThan(all);

  await page.reload();
  await expect(page).toHaveURL(/species=cat/);
  await expect(
    page.getByRole("radio", { name: "Cats" }),
  ).toBeChecked();

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
  expect(errors).toEqual([]);
});

test("unknown query values are ignored", async ({ page }) => {
  await open(page, "/pets?species=ferret&age=ancient&radius=7");
  await expect(countText(page)).toBeVisible();
});

test("filters that match nothing offer to clear them", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, "/pets?species=cat&size=large&age=baby&radius=5&sex=male");
  await expect(page.getByText("Not a whisker matches those filters.")).toBeVisible();

  const clear = page.getByRole("button", { name: "Clear filters" }).first();
  await clickUntil(
    () => clear.click(),
    () => expect(page).not.toHaveURL(/species=/, { timeout: 2000 }),
  );
  await expect(countText(page)).toBeVisible();
});

test("on a phone, the filters unfold below the strip and fold away", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/pets");
  const all = await total(page);

  const filters = page.getByRole("button", { name: /^Filters/ });
  await expect(filters).toHaveAttribute("aria-expanded", "false");
  await clickUntil(
    () => filters.click(),
    () => expect(filters).toHaveAttribute("aria-expanded", "true", { timeout: 2000 }),
  );
  const paper = page.getByRole("group", { name: "Filters", exact: true });
  await paper.getByRole("button", { name: /^Age/ }).click();
  await page.getByRole("option", { name: /^1–3 yrs/ }).click();
  await expect(page).toHaveURL(/age=young/);

  await filters.click();
  await expect(paper).toBeHidden();
  await expect.poll(() => total(page)).toBeLessThan(all);
  await expect(page.getByRole("button", { name: /^Filters.*1/ })).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
});

const distances = async (page: Page) =>
  (
    await page
      .getByRole("button", { name: / \d+ days$/ })
      .evaluateAll((cards) => cards.map((card) => card.getAttribute("aria-label") ?? ""))
  ).map((text) => Number(text.match(/, (\d+) km away/)?.[1] ?? 0));

test("a visitor sorts pets and best fit leads when answers are known", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, "/pets");
  const sort = page.getByRole("button", { name: /^Sort by/ });
  await expect(sort).toHaveAccessibleName("Sort by: Newest");
  await clickUntil(
    () => sort.click(),
    () => expect(page.getByRole("option", { name: "Newest" })).toBeVisible({ timeout: 2000 }),
  );
  await expect(page.getByRole("option", { name: "Best fit" })).toHaveCount(0);

  await open(page, "/pets?home=flat&household=adults&away=few_hours");
  await expect(sort).toHaveAccessibleName("Sort by: Best fit");

  await clickUntil(
    async () => {
      await sort.click();
      await page.getByRole("option", { name: "Nearest" }).click({ timeout: 2000 });
    },
    () => expect(page).toHaveURL(/sort=nearest/, { timeout: 2000 }),
  );
  await expect(sort).toHaveAccessibleName("Sort by: Nearest");
  await expect
    .poll(async () => {
      const km = await distances(page);
      return km.every((d, i) => i === 0 || d >= km[i - 1]);
    })
    .toBe(true);
  await expect(page.getByRole("button", { name: "Show more" })).toHaveCount(
    (await total(page)) > 24 ? 1 : 0,
  );

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
  expect(errors).toEqual([]);
});
