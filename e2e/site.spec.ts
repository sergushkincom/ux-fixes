import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("filter the list, open the fix, move the slider, and pin a problem", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "UX fixes" })).toBeVisible();
  await expect(page.locator(".topbar")).toBeVisible();
  const github = page.getByRole("link", { name: "GitHub" });
  await expect(github).toHaveAttribute("href", "https://github.com/sergushkincom/ux-fixes");
  await expect(github).toHaveAttribute("rel", "noopener noreferrer");
  await page.getByRole("link", { name: "Annoyance log" }).click();
  await expect(page).toHaveURL(/\/log$/);
  await expect(page.getByRole("heading", { level: 1, name: "Annoyance log" })).toBeVisible();
  await expect(page.getByRole("link", { name: /chip row/ })).toHaveAttribute(
    "href",
    "/granola-import",
  );
  await page.goto("/");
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
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1, name: "Import transcripts" })).toBeVisible();
  await expect(page.getByText("Unofficial concept, not affiliated with Granola.").first()).toBeVisible();
  const product = page.getByRole("link", { name: /Granola/ });
  await expect(product).toHaveAttribute("href", "https://www.granola.ai");
  await expect(product).toHaveAttribute("target", "_blank");
  await expect(product).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByRole("link", { name: "Figma" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Code" })).toHaveCount(0);

  const slider = page.getByRole("slider", { name: "Compare before and after" });
  await expect(slider).toHaveValue("88");
  await slider.focus();
  await slider.press("ArrowLeft");
  await expect(slider).toHaveValue("87");

  await page.locator("#problem-1").click();
  await expect(page).toHaveURL(/\/granola-import#problem-1$/);
  const pin = page.getByRole("link", { name: "1. Choice with no effect", exact: true });
  await expect(pin).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#problem-1")).toHaveAttribute("aria-current", "true");
  await expect(page.getByTestId("comparison")).toBeInViewport();

  await pin.click();
  await expect(page).toHaveURL(/#problem-1$/);
  await expect(page.locator("#problem-1")).toBeInViewport();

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
});

test("a deep link highlights that pin", async ({ page }) => {
  await page.goto("/granola-import#problem-2");
  await expect(page.locator("#problem-2")).toHaveAttribute("aria-current", "true");
  await expect(
    page.getByRole("link", { name: "2. One choice, three accordions", exact: true }),
  ).toHaveAttribute("aria-current", "true");
});

test("the import sketch enables copy after connect", async ({ page }) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/granola-import");
  const who = page.locator(".proto-who");
  await expect(who).toContainText("You");
  await expect(who).not.toContainText("Denys");
  const copy = page.getByRole("button", { name: "Copy import prompt" });
  await expect(copy).toBeDisabled();
  await expect(page.getByTestId("import-path")).toContainText("Zoom");
  await expect(page.getByTestId("import-path")).toContainText("Claude");

  const zoom = page.getByRole("radio", { name: /^Zoom/ });
  await zoom.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: /Google Meet/ })).toBeChecked();
  await expect(page.getByTestId("import-path")).toContainText("Google Meet");
  await page.keyboard.press("ArrowLeft");
  await expect(zoom).toBeChecked();

  await page.getByRole("button", { name: "Connect Zoom" }).click();
  await expect(copy).toBeEnabled();
  await copy.click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("Zoom");
});

test("a pin is clickable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/granola-import");
  const pin = page.getByRole("link", { name: "2. One choice, three accordions", exact: true });
  await pin.scrollIntoViewIfNeeded();
  await pin.click();
  await expect(pin).toHaveAttribute("aria-current", "true");
  await expect(page).toHaveURL(/#problem-2$/);

  const scroll = page.getByTestId("prototype-scroll");
  expect(await scroll.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  const connect = page.getByRole("button", { name: "Connect Zoom" });
  await connect.scrollIntoViewIfNeeded();
  await connect.click();
  await expect(page.getByRole("button", { name: "Copy import prompt" })).toBeEnabled();
});

test("prototype clicks do not shift the page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/granola-import");

  async function boxes() {
    return page.evaluate(() => {
      function read(element: Element | null) {
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        return { x: rect.x, y: rect.y, w: rect.width, h: rect.height };
      }
      const principles = [...document.querySelectorAll("h2")].find(
        (element) => element.textContent?.trim() === "Principles",
      );
      return {
        scroll: window.scrollY,
        rects: [
          read(document.querySelector(".topbar")),
          read(document.querySelector("h1")),
          read(document.querySelector("[data-testid=comparison]")),
          read(document.querySelector("#problem-1")),
          read(document.querySelector("[data-testid=prototype-scroll]")),
          read(document.querySelector("[data-testid=import-path]")),
          read(document.querySelector("[data-testid=proto-stage]")),
          read(document.querySelector("[data-testid=copy-prompt]")),
          read(principles ?? null),
          read(document.querySelector(".footer")),
        ],
      };
    });
  }

  function same(
    before: { scroll: number; rects: ({ x: number; y: number; w: number; h: number } | null)[] },
    after: { scroll: number; rects: ({ x: number; y: number; w: number; h: number } | null)[] },
  ) {
    expect(Math.abs(after.scroll - before.scroll)).toBeLessThanOrEqual(1);
    expect(after.rects).toHaveLength(before.rects.length);
    before.rects.forEach((rect, index) => {
      const next = after.rects[index];
      expect(rect).not.toBeNull();
      expect(next).not.toBeNull();
      if (!rect || !next) return;
      expect(Math.abs(rect.x - next.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(rect.y - next.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(rect.w - next.w)).toBeLessThanOrEqual(1);
      expect(Math.abs(rect.h - next.h)).toBeLessThanOrEqual(1);
    });
  }

  const steps = [
    page.locator(".proto-choice", { hasText: "Google Meet" }),
    page.locator(".proto-choice", { hasText: "Zoom" }),
    page.locator(".proto-segment label", { hasText: "Upload export" }),
    page.locator(".proto-segment label", { hasText: "Paste manually" }),
    page.locator(".proto-segment label", { hasText: "With AI agent" }),
    page.locator(".proto-agent", { hasText: "ChatGPT" }),
    page.locator(".proto-agent", { hasText: "Claude" }),
    page.getByRole("button", { name: "Connect Zoom" }),
    page.getByTestId("copy-prompt"),
  ];
  for (const step of steps) {
    await step.scrollIntoViewIfNeeded();
    const current = await boxes();
    await step.click();
    const next = await boxes();
    same(current, next);
  }
});
