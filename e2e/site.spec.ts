import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("filter the list, open the fix, move the slider, and pin a problem", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "UX fixes" })).toBeVisible();
  await expect(
    page.getByText("Unofficial concepts. Not affiliated with the products shown.").first(),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /Import transcripts/ })).toBeVisible();

  const saas = page.getByRole("button", { name: "SaaS" });
  await saas.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/product=saas/);
  await expect(page.getByText("Nothing matches these filters.")).toBeVisible();
  await expect(page.getByText("0 fixes")).toBeVisible();

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL("/");

  const integrations = page.getByRole("button", { name: "Integrations" });
  await integrations.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/problem=integrations/);
  await expect(page.getByText("1 fix")).toBeVisible();
  await expect(page.getByRole("link", { name: /Import transcripts/ })).toBeVisible();

  await page.getByRole("link", { name: /Import transcripts/ }).click();
  await expect(page).toHaveURL(/\/granola-import$/);
  await expect(page.getByRole("heading", { level: 1, name: "Import transcripts" })).toBeVisible();
  await expect(page.getByText("Unofficial concept, not affiliated with Granola.").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Figma" })).toHaveAttribute(
    "href",
    "https://www.figma.com/design/PFGpxEnitd5X3vbjdtsFVG?node-id=155-789",
  );
  await expect(page.getByRole("link", { name: "Code" })).toHaveCount(0);

  const slider = page.getByRole("slider", { name: "Compare before and after" });
  await expect(slider).toHaveValue("88");
  await slider.focus();
  await slider.press("ArrowLeft");
  await expect(slider).toHaveValue("87");

  const pin = page.getByRole("button", { name: "1. Choice with no effect", exact: true });
  await pin.click();
  await expect(pin).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /The platform choice/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  const frame = page.getByTestId("comparison");
  await slider.scrollIntoViewIfNeeded();
  const track = await slider.boundingBox();
  if (!track) throw new Error("slider has no box");
  await page.mouse.move(track.x + track.width * 0.85, track.y + track.height / 2);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width * 0.3, track.y + track.height / 2, { steps: 12 });
  await page.mouse.up();
  expect(Number(await slider.inputValue())).toBeLessThan(50);
  const position = await frame.evaluate((element) =>
    getComputedStyle(element).getPropertyValue("--pos"),
  );
  expect(Number.parseFloat(position)).toBeLessThan(50);

  await page.getByRole("button", { name: /Three import methods/ }).click();
  await expect(
    page.getByRole("button", { name: "2. One choice, three accordions", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("a pin is clickable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/granola-import");
  const pin = page.getByRole("button", { name: "2. One choice, three accordions", exact: true });
  await pin.scrollIntoViewIfNeeded();
  await pin.click();
  await expect(pin).toHaveAttribute("aria-pressed", "true");
});
