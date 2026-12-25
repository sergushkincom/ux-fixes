import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

// With few fixes the home page shows large pairs and no controls. A link with a filter opens the
// filtered list, and the controls stay after a reset.
async function openList(page: Page) {
  await page.goto("/?product=ai-tools");
  await expect(page.getByRole("button", { name: "AI tools 1" })).toHaveAttribute("aria-pressed", "true");
  await page.locator(".reset-filters").press("Enter");
  await expect(page).toHaveURL("/");
  await expect(page.locator(".reset-filters")).toHaveCount(0);
}

for (const width of [1440, 390]) {
  test(`the home page shows a large before and after without filters at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const pair = page.getByTestId("card-pair");
    await expect(pair).toBeVisible();
    await expect(pair).toContainText("Before");
    await expect(pair).toContainText("After");
    await expect(page.getByRole("searchbox")).toHaveCount(0);
    await expect(page.locator(".chip")).toHaveCount(0);
    await expect(page.locator(".count")).toHaveCount(0);

    const [before, after] = await Promise.all([
      pair.locator("img").nth(0).boundingBox(),
      pair.locator("img").nth(1).boundingBox(),
    ]);
    if (!before || !after) throw new Error("the pair has no box");
    expect(before.width).toBeGreaterThan(340);
    expect(after.width).toBeGreaterThan(340);
    if (width > 640) expect(after.x).toBeGreaterThan(before.x + before.width);
    else expect(after.y).toBeGreaterThan(before.y + before.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

    const link = page.getByRole("link", { name: /Import transcripts/ });
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/granola-import$/);
  });
}

test("a filter link still opens the filtered list", async ({ page }) => {
  await page.goto("/?product=saas");
  await expect(page.getByRole("button", { name: "SaaS 0" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Nothing matches these filters.")).toBeVisible();
  await page.locator(".reset-filters").click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: /Import transcripts/ })).toBeVisible();

  await page.goto("/?product=nope");
  await expect(page.getByTestId("card-pair")).toBeVisible();
  await expect(page.locator(".chip")).toHaveCount(0);
});

test("filter the list, open the fix, move the slider, and pin a problem", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "UX fixes" })).toBeVisible();
  await expect(page.locator(".topbar")).toBeVisible();
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\.png$/);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", /\/og\.png$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
  await expect(page.locator(".footer").getByRole("link", { name: /Built by Denys Sergushkin/ })).toHaveAttribute(
    "href",
    "https://sergushkin.dev",
  );
  const icon = await page.request.get("/favicon.ico");
  expect(icon.ok()).toBe(true);
  const card = await page.request.get("/og.png");
  expect(card.ok()).toBe(true);
  expect(card.headers()["content-type"]).toContain("image/png");
  const github = page.locator(".topbar").getByRole("link", { name: "GitHub" });
  await expect(github).toHaveAttribute("href", "https://github.com/sergushkincom/ux-fixes");
  await expect(github).toHaveAttribute("rel", "noopener noreferrer");
  await page.getByRole("link", { name: "Annoyance log" }).click();
  await expect(page).toHaveURL(/\/log$/);
  await expect(page.getByRole("heading", { level: 1, name: "Annoyance log" })).toBeVisible();
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\.png$/);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", /\/og\.png$/);
  await expect(page.getByRole("link", { name: "See the fix" })).toHaveAttribute(
    "href",
    "/granola-import",
  );
  await page.goto("/");
  await expect(
    page.getByText("Unofficial concepts. Not affiliated with the products shown.").first(),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /Import transcripts/ })).toBeVisible();

  await openList(page);
  await expect(page.getByRole("button", { name: "SaaS 0" })).toBeVisible();
  await expect(page.getByRole("button", { name: "AI tools 1" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Integrations 1" })).toBeVisible();

  const saas = page.getByRole("button", { name: "SaaS 0" });
  await saas.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/product=saas/);
  await expect(page.getByText("Nothing matches these filters.")).toBeVisible();
  await expect(page.getByText("0 fixes")).toBeVisible();
  await expect(page.getByRole("group", { name: "Suggested filters" })).toBeVisible();
  await expect(page.getByRole("button", { name: "AI tools 1" }).nth(1)).toBeVisible();

  await page.locator(".reset-filters").click();
  await expect(page).toHaveURL("/");

  const integrations = page.getByRole("button", { name: "Integrations 1" });
  await integrations.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/problem=integrations/);
  await expect(page.getByText("1 fix")).toBeVisible();
  await expect(page.getByRole("button", { name: "SaaS 0" })).toBeVisible();
  await expect(page.getByRole("button", { name: "AI tools 1" })).toBeVisible();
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
  await expect(slider).toHaveValue("50");
  await slider.focus();
  await slider.press("ArrowLeft");
  await expect(slider).toHaveValue("49");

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

  await page.locator(".proto-choice", { hasText: "Otter" }).click();
  await expect(page.getByRole("radio", { name: /Upload export/ })).toBeChecked();
  await expect(page.getByRole("radio", { name: /With AI agent/ })).toBeDisabled();
  await expect(page.getByTestId("import-path")).toContainText("Export needed");
  const importExport = page.getByRole("button", { name: "Import export" });
  await expect(importExport).toBeDisabled();
  await page.getByRole("button", { name: "Choose sample export" }).click();
  await expect(importExport).toBeEnabled();
  await importExport.click();
  await expect(page.getByRole("button", { name: "Imported" })).toBeVisible();

  await page.locator(".proto-choice", { hasText: "Zoom" }).click();
  await page.locator(".proto-segment label", { hasText: "Paste manually" }).click();
  await expect(page.getByTestId("import-path")).toContainText("Transcript needed");
  const importPaste = page.getByRole("button", { name: "Import transcript" });
  await expect(importPaste).toBeDisabled();
  await page.getByLabel("Transcript").fill("Alex: We should import this.");
  await expect(importPaste).toBeEnabled();
  await importPaste.click();
  await expect(page.getByRole("button", { name: "Imported" })).toBeVisible();
});

test("quick search, slash, escape, and reset on the home list", async ({ page }) => {
  await openList(page);
  const search = page.getByRole("searchbox", { name: "Search" });
  await expect(search).toBeVisible();
  await expect(page.getByRole("button", { name: "SaaS 0" })).toBeEnabled();
  await page.locator("h1").click();
  await page.keyboard.press("/");
  await expect(search).toBeFocused();
  await search.fill("granola");
  await expect(page).toHaveURL(/q=granola/);
  await expect(page.getByText("1 fix")).toBeVisible();
  await expect(page.getByRole("link", { name: /Import transcripts/ })).toBeVisible();
  await page.keyboard.press("/");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("granola/");

  await search.fill("missing");
  await expect(page.getByText("Nothing matches this search.")).toBeVisible();
  await expect(page.getByText("0 fixes")).toBeVisible();
  await expect(page.getByRole("group", { name: "Suggested filters" })).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(search).toHaveValue("");
  await expect(search).not.toBeFocused();
  await expect(page).toHaveURL("/");
  await expect(page.getByText("1 fix")).toBeVisible();

  await page.getByRole("button", { name: "SaaS 0" }).click();
  await expect(page.getByRole("button", { name: "Reset filters" })).toBeVisible();
  await page.getByRole("group", { name: "Suggested filters" }).getByRole("button", { name: "Integrations 1" }).click();
  await expect(page).toHaveURL(/problem=integrations/);
  await expect(page.getByText("1 fix")).toBeVisible();
  await page.locator(".reset-filters").click();
  await expect(page).toHaveURL("/");
});

test("the log filters by status from the keyboard", async ({ page }) => {
  await page.goto("/log");
  const status = page.getByRole("group", { name: "Status" });
  const all = status.getByRole("button", { name: "All 1" });
  const logged = status.getByRole("button", { name: "Logged 0" });
  const breaking = status.getByRole("button", { name: "Breaking down 0" });
  const fixed = status.getByRole("button", { name: "Fixed 1" });

  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(logged).toHaveAttribute("aria-pressed", "false");
  await expect(breaking).toHaveAttribute("aria-pressed", "false");
  await expect(fixed).toHaveAttribute("aria-pressed", "false");

  const steps = page.getByRole("list", { name: "Status" }).getByRole("listitem");
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(0)).toHaveText(/Logged/);
  await expect(steps.nth(0)).toContainText("done");
  await expect(steps.nth(1)).toHaveText(/Breaking down/);
  await expect(steps.nth(1)).toContainText("done");
  await expect(steps.nth(2)).toContainText("Fixed");
  await expect(steps.nth(2)).toHaveAttribute("aria-current", "step");

  const strike = page.getByTestId("log-strike");
  await expect(strike).toHaveCSS("animation-name", "none");
  await expect(strike).toHaveCSS("text-decoration-line", "none");
  const background = await strike.evaluate((element) => getComputedStyle(element).backgroundSize);
  expect(background.startsWith("100%")).toBe(true);
  const link = page.getByRole("link", { name: "See the fix" });
  await expect(link).toHaveCSS("animation-name", "none");
  await expect(link).toHaveCSS("opacity", "1");
  await expect(link).toHaveAttribute("href", "/granola-import");

  await logged.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/status=logged/);
  await expect(logged).toHaveAttribute("aria-pressed", "true");
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".log-empty")).toHaveText("Nothing in this status.");
  await expect(page.getByRole("group", { name: "Suggested filters" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Fixed 1" }).nth(1)).toBeVisible();
  await expect(link).toHaveCount(0);

  await breaking.focus();
  await page.keyboard.press("Space");
  await expect(page).toHaveURL(/status=breaking-down/);
  await expect(breaking).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".log-empty")).toHaveText("Nothing in this status.");

  await fixed.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/status=fixed/);
  await expect(fixed).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "See the fix" })).toHaveAttribute("href", "/granola-import");
  await page.locator(".reset-filters").click();
  await expect(page).toHaveURL(/\/log$/);
  const search = page.getByRole("searchbox", { name: "Search" });
  await expect(search).toBeVisible();
  await page.locator("h1").click();
  await page.keyboard.press("/");
  await expect(search).toBeFocused();
  await search.fill("granola");
  await expect(page).toHaveURL(/q=granola/);
  await expect(page.getByRole("button", { name: "All 1" })).toBeVisible();
  await expect(page.getByRole("link", { name: "See the fix" })).toBeVisible();
  await search.fill("missing");
  await expect(page.locator(".log-empty")).toHaveText("Nothing matches this search.");
  await page.keyboard.press("Escape");
  await expect(search).toHaveValue("");
  await expect(page).toHaveURL(/\/log$/);
  await page.getByRole("link", { name: "See the fix" }).click();
  await expect(page).toHaveURL(/\/granola-import$/);
});

test("a fixed line draws the strike and slides the fix link in", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/log");
  const strike = page.getByTestId("log-strike");
  const link = page.getByRole("link", { name: "See the fix" });
  await expect(strike).toHaveCSS("animation-name", "log-strike-draw");
  await expect(link).toHaveCSS("animation-name", "log-fix-in");
  await strike.evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished)),
  );
  await link.evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished)),
  );
  await expect(link).toHaveCSS("opacity", "1");
  const background = await strike.evaluate((element) => getComputedStyle(element).backgroundSize);
  expect(Number.parseFloat(background)).toBeGreaterThan(0);
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`the atlas footer stays on the first screen at ${size.width}px`, async ({ page }) => {
    await page.setViewportSize(size);
    for (const path of ["/", "/log", "/granola-import", "/missing-page"]) {
      await page.goto(path);
      const footer = page.locator(".footer");
      await expect(footer).toBeVisible();
      await expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute(
        "href",
        "https://github.com/sergushkincom/ux-fixes",
      );
      await expect(footer.getByRole("link", { name: "README" })).toHaveAttribute(
        "href",
        "https://github.com/sergushkincom/ux-fixes#readme",
      );
      await expect(footer.getByRole("link", { name: /Built by Denys Sergushkin/ })).toHaveAttribute(
        "href",
        "https://sergushkin.dev",
      );
      if (size.width >= 640) {
        await expect(footer.getByText("MIT licensed · Design prototype")).toBeVisible();
      } else {
        await expect(footer.getByText("MIT licensed · Design prototype")).toBeHidden();
      }

      const layout = await page.evaluate(() => {
        const footerEl = document.querySelector(".footer");
        const pageEl = document.querySelector(".page");
        if (!footerEl || !pageEl) return null;
        const footerBox = footerEl.getBoundingClientRect();
        const pageBox = pageEl.getBoundingClientRect();
        return {
          footerTop: footerBox.top,
          footerBottom: footerBox.bottom,
          pageBottom: pageBox.bottom,
          viewport: window.innerHeight,
          pageScroll: pageEl.scrollTop,
        };
      });
      if (!layout) throw new Error("footer layout is missing");
      expect(layout.pageScroll).toBe(0);
      expect(layout.footerBottom).toBeGreaterThan(layout.viewport - 2);
      expect(layout.footerTop).toBeGreaterThan(layout.viewport - 48);
      expect(layout.pageBottom).toBeLessThanOrEqual(layout.footerTop + 1);
      expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(1);
      await page.evaluate(() => window.scrollTo(0, 400));
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    }

    await page.goto("/");
    await page.locator(".page").evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    const afterScroll = await page.evaluate(() => {
      const footerEl = document.querySelector(".footer");
      const pageEl = document.querySelector(".page");
      const main = document.querySelector("main");
      if (!footerEl || !pageEl || !main) return null;
      return {
        footerTop: footerEl.getBoundingClientRect().top,
        mainBottom: main.getBoundingClientRect().bottom,
        pageBottom: pageEl.getBoundingClientRect().bottom,
      };
    });
    if (!afterScroll) throw new Error("footer layout is missing after scroll");
    expect(afterScroll.mainBottom).toBeLessThanOrEqual(afterScroll.footerTop + 1);
    expect(afterScroll.pageBottom).toBeLessThanOrEqual(afterScroll.footerTop + 1);
  });
}

test("public pages keep the written lines and hide draft notes", async ({ page }) => {
  for (const path of ["/", "/log", "/granola-import"]) {
    await page.goto(path);
    expect(await page.content()).not.toContain("[DENYS:");
  }
  await page.goto("/");
  await expect(
    page.getByText(
      "I log what annoys me in the products I use daily. I pick one, break it down, and redesign it.",
    ),
  ).toBeVisible();
  await page.goto("/granola-import");
  await expect(
    page.getByText(
      "I open Import transcripts and the one path is buried in a chip row and three equal accordions.",
    ),
  ).toBeVisible();
});

test("the comparison works with a thumb on a phone and a tablet", async ({ page }) => {
  for (const size of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/granola-import");
    const frame = page.getByTestId("comparison");
    await frame.scrollIntoViewIfNeeded();
    const slider = page.getByRole("slider", { name: "Compare before and after" });
    await expect(slider).toBeVisible();

    const layout = await page.evaluate(() => {
      function box(element: Element) {
        const rect = element.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
      }
      const grab = document.querySelector(".handle-grab");
      const range = document.querySelector(".compare-range");
      if (!grab || !range) return null;
      return {
        grab: box(grab),
        pins: [...document.querySelectorAll(".pin")].map((pin) => ({
          ...box(pin),
          hidden: getComputedStyle(pin).visibility === "hidden",
        })),
        knob: getComputedStyle(document.querySelector(".handle-line")!, "::after").width,
        rangeHeight: range.getBoundingClientRect().height,
      };
    });
    if (!layout) throw new Error("comparison controls are missing");
    expect(layout.pins).toHaveLength(5);
    expect(Number.parseFloat(layout.knob)).toBeLessThanOrEqual(24);
    expect(layout.rangeHeight).toBeGreaterThanOrEqual(44);
    for (const pin of layout.pins) {
      expect(pin.hidden).toBe(true);
    }

    await slider.fill("90");
    await expect(page.getByRole("link", { name: "1. Choice with no effect", exact: true })).toBeVisible();
    const revealed = await page.evaluate(() => {
      function box(element: Element) {
        const rect = element.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
      }
      const grab = document.querySelector(".handle-grab");
      if (!grab) return null;
      return {
        grab: box(grab),
        pins: [...document.querySelectorAll(".pin")].map((pin) => ({
          ...box(pin),
          hidden: getComputedStyle(pin).visibility === "hidden",
        })),
      };
    });
    if (!revealed) throw new Error("comparison handle is missing");
    for (const pin of revealed.pins) {
      expect(pin.hidden).toBe(false);
      expect(pin.width).toBeGreaterThanOrEqual(44);
      expect(pin.height).toBeGreaterThanOrEqual(44);
      expect(pin.right).toBeLessThanOrEqual(revealed.grab.left + 1);
    }
    for (let i = 0; i < revealed.pins.length; i += 1) {
      for (let j = i + 1; j < revealed.pins.length; j += 1) {
        const a = revealed.pins[i];
        const b = revealed.pins[j];
        const overlaps =
          a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
        expect(overlaps).toBe(false);
      }
    }

    const pin = page.getByRole("link", { name: "4. Three levels of nesting", exact: true });
    await pin.click();
    await expect(pin).toHaveAttribute("aria-current", "true");
    await expect(page).toHaveURL(/#problem-4$/);
    await expect(page.locator("#problem-4")).toBeInViewport();

    const before = Number(await slider.inputValue());
    await slider.scrollIntoViewIfNeeded();
    const track = await slider.boundingBox();
    if (!track) throw new Error("slider has no box");
    await page.mouse.move(track.x + track.width * 0.82, track.y + track.height / 2);
    await page.mouse.down();
    await page.mouse.move(track.x + track.width * 0.28, track.y + track.height / 2, { steps: 10 });
    await page.mouse.up();
    expect(Number(await slider.inputValue())).toBeLessThan(before - 10);
    await expect(page).toHaveURL(/#problem-4$/);
  }
});

test("a pin is clickable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/granola-import");
  const slider = page.getByRole("slider", { name: "Compare before and after" });
  await slider.fill("90");
  const pin = page.getByRole("link", { name: "2. One choice, three accordions", exact: true });
  await expect(pin).toBeVisible();
  await pin.scrollIntoViewIfNeeded();
  await pin.click();
  await expect(pin).toHaveAttribute("aria-current", "true");
  await expect(page).toHaveURL(/#problem-2$/);

  const scroll = page.getByTestId("prototype-scroll");
  expect(await scroll.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  const connect = page.getByRole("button", { name: "Connect Zoom" });
  await expect(connect).toBeVisible();
  await connect.click();
  await expect(page.getByRole("button", { name: "Copy import prompt" })).toBeEnabled();
});

async function wipeClip(page: Page) {
  return page.locator(".thumb-wipe").evaluate((element) => getComputedStyle(element).clipPath);
}

async function finishWipe(page: Page) {
  await page.locator(".thumb-wipe").evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished)),
  );
}

test("the home card rests on before and wipes to after", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const images: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "image") images.push(new URL(request.url()).pathname);
  });
  await openList(page);

  const link = page.getByRole("link", { name: /Import transcripts/ });
  await expect(link).not.toHaveAccessibleName(/Before|After/);
  await expect(page.locator(".thumb-label-before")).toBeVisible();
  await expect(page.locator(".thumb-label-after")).toBeHidden();
  await expect(page.locator(".thumb-shot img")).toHaveAttribute("src", "/fixes/granola-import/before.png");
  await expect(page.locator(".thumb-wipe img")).toHaveAttribute("src", "/fixes/granola-import/after.png");
  expect(await wipeClip(page)).toContain("100%");
  expect(images.some((path) => path.includes("/_next/image"))).toBe(false);
  expect(images).toContain("/fixes/granola-import/before.avif");
  expect(images).toContain("/fixes/granola-import/after.avif");

  const duration = await page
    .locator(".thumb-wipe")
    .evaluate((element) => getComputedStyle(element).transitionDuration);
  expect(Number.parseFloat(duration)).toBeGreaterThan(0.2);

  await page.locator(".card").hover();
  await finishWipe(page);
  expect(await wipeClip(page)).toBe("inset(0px)");
  await expect(page.locator(".thumb-label-after")).toBeVisible();
  await expect(page.locator(".thumb-label-before")).toBeHidden();

  await page.locator(".home-title").hover();
  await finishWipe(page);
  expect(await wipeClip(page)).toContain("100%");
  await expect(page.locator(".thumb-label-before")).toBeVisible();

  await link.focus();
  await finishWipe(page);
  expect(await wipeClip(page)).toBe("inset(0px)");
  await expect(page.locator(".thumb-label-after")).toBeVisible();

  await page.locator("[data-testid=card-thumb]").click();
  await expect(page).toHaveURL(/\/granola-import$/);
});

test("reduced motion swaps the home card without a wipe", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openList(page);
  const duration = await page
    .locator(".thumb-wipe")
    .evaluate((element) => getComputedStyle(element).transitionDuration);
  expect(Number.parseFloat(duration)).toBeLessThan(0.05);

  await page.getByRole("link", { name: /Import transcripts/ }).focus();
  expect(await wipeClip(page)).toBe("inset(0px)");
  await expect(page.locator(".thumb-label-after")).toBeVisible();
  await expect(page.locator(".thumb-label-before")).toBeHidden();
});

test.describe("a touch on the home card", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("a tap on the thumbnail toggles and the title still opens the fix", async ({ page }) => {
    await openList(page);
    expect(
      await page.evaluate(() => window.matchMedia("(hover: none), (pointer: coarse)").matches),
    ).toBe(true);

    const thumb = page.locator("[data-testid=card-thumb]");
    await thumb.scrollIntoViewIfNeeded();
    const box = await thumb.boundingBox();
    if (!box) throw new Error("thumbnail has no box");
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

    await page.touchscreen.tap(point.x, point.y);
    await expect(page).toHaveURL("/");
    await expect(thumb).toHaveClass(/is-after/);
    expect(await wipeClip(page)).toBe("inset(0px)");
    await expect(page.locator(".thumb-label-after")).toBeVisible();

    await page.touchscreen.tap(point.x, point.y);
    await expect(page).toHaveURL("/");
    await expect(thumb).not.toHaveClass(/is-after/);
    expect(await wipeClip(page)).toContain("100%");
    await expect(page.locator(".thumb-label-before")).toBeVisible();

    const heading = page.getByRole("heading", { name: "Import transcripts" });
    await heading.scrollIntoViewIfNeeded();
    const title = await heading.boundingBox();
    if (!title) throw new Error("title has no box");
    await page.touchscreen.tap(title.x + 12, title.y + title.height / 2);
    await expect(page).toHaveURL(/\/granola-import$/);
  });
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
