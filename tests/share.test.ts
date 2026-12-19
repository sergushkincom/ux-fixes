import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { shareImage } from "@/lib/site";

function pngSize(path: string) {
  const bytes = readFileSync(path);
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

describe("share files", () => {
  it("keeps a static Open Graph card in public/", () => {
    const file = join(process.cwd(), "public", "og.png");
    expect(existsSync(file)).toBe(true);
    expect(pngSize(file)).toEqual({ width: 1200, height: 630 });
    expect(shareImage.url).toBe("/og.png");
  });

  it("keeps a static favicon", () => {
    expect(existsSync(join(process.cwd(), "app", "icon.svg"))).toBe(true);
    expect(existsSync(join(process.cwd(), "app", "favicon.ico"))).toBe(true);
    expect(existsSync(join(process.cwd(), "app", "icon.tsx"))).toBe(false);
  });
});
