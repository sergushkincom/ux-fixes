import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { annoyances, statusLabel } from "@/content/annoyances";
import { fixes, getFix, tagLabels } from "@/content/fixes";
import { homeDisclaimer, homeIntro } from "@/content/site";
import { PROBLEM_TYPES, PRODUCT_TYPES } from "@/content/types";

const root = fileURLToPath(new URL("..", import.meta.url));

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name === ".git") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(tsx?|md|css|mjs|yml|txt)$/.test(name)) out.push(path);
  }
  return out;
}

describe("fix data", () => {
  it("has one Granola fix and the files that go with it", () => {
    expect(fixes.map((fix) => fix.slug)).toEqual(["granola-import"]);
    expect(fixes.map((fix) => fix.product)).toEqual(["Granola"]);
    const fix = getFix("granola-import");
    expect(fix).toBeDefined();
    if (!fix) return;
    for (const ext of ["png", "webp", "avif"]) {
      for (const name of ["before", "after"]) {
        const file = join(root, "public/fixes/granola-import", `${name}.${ext}`);
        expect(statSync(file).size).toBeGreaterThan(1000);
      }
    }
    expect(fix.before.src).toBe("/fixes/granola-import/before.png");
    expect(fix.after.src).toBe("/fixes/granola-import/after.png");
  });

  it("uses the pin positions and the source wording", () => {
    const fix = fixes[0];
    expect(fix.pins).toHaveLength(5);
    expect(fix.pins.map((pin) => [pin.n, pin.x, pin.y])).toEqual([
      [1, 84, 24.9],
      [2, 84, 76.8],
      [3, 81.8, 56.1],
      [4, 81.8, 51.5],
      [5, 82.5, 68.8],
    ]);
    for (const pin of fix.pins) {
      expect(pin.title.length).toBeGreaterThan(0);
      expect(pin.line.length).toBeGreaterThan(0);
      expect(pin.x).toBeGreaterThan(0);
      expect(pin.x).toBeLessThanOrEqual(100);
      expect(pin.y).toBeGreaterThan(0);
      expect(pin.y).toBeLessThanOrEqual(100);
    }
    expect(fix.principles).toHaveLength(5);
    expect(fix.applied.length).toBeGreaterThanOrEqual(3);
    expect(fix.fix.length).toBeGreaterThanOrEqual(1);
    expect(fix.problem.length).toBeGreaterThan(0);
    expect(fix.annoyance).toMatch(/^I /);
    expect(annoyances).toHaveLength(1);
    expect(annoyances[0]).toMatchObject({
      product: "Granola",
      status: "fixed",
      slug: "granola-import",
      line: fix.annoyance,
    });
    expect(statusLabel("fixed")).toBe("Fixed");
    expect(statusLabel("logged")).toBe("Logged");
    expect(statusLabel("breaking-down")).toBe("Breaking down");
    expect(fix.disclaimer).toBe(`Unofficial concept, not affiliated with ${fix.product}.`);
    expect(fix.figma).toBeUndefined();
    expect(fix.code).toBeUndefined();
    expect(fix.productUrl).toBe("https://www.granola.ai");
    expect(fix.media).toBeUndefined();
    for (const pin of fix.pins) expect(pin.media).toBeUndefined();
    expect(fix.date).toBe("2026-12-04");
  });

  it("only uses tags from the filter lists", () => {
    const products = new Set(PRODUCT_TYPES.map((item) => item.id));
    const problems = new Set(PROBLEM_TYPES.map((item) => item.id));
    for (const fix of fixes) {
      expect(fix.productTypes.length).toBeGreaterThan(0);
      expect(fix.problemTypes.length).toBeGreaterThan(0);
      for (const id of fix.productTypes) expect(products.has(id)).toBe(true);
      for (const id of fix.problemTypes) expect(problems.has(id)).toBe(true);
      expect(new Set(fix.pins.map((pin) => pin.n)).size).toBe(fix.pins.length);
    }
    expect(tagLabels(fixes[0])).toEqual([
      "AI tools",
      "Productivity",
      "Integrations",
      "Onboarding",
    ]);
  });

  it("keeps the home lines and leaves out contact details", () => {
    expect(homeIntro.length).toBeGreaterThan(0);
    expect(homeDisclaimer).toBe("Unofficial concepts. Not affiliated with the products shown.");
    const blob = walk(root)
      .map((file) => readFileSync(file, "utf8"))
      .join("\n");
    expect(blob).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    expect(blob).not.toMatch(/\+\d{8,}/);
  });
});
