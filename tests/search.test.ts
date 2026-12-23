import { describe, expect, it } from "vitest";
import { matchesQuery, normalizeQuery, parseSearchQuery } from "@/lib/search";

describe("search query", () => {
  it("trims and collapses space", () => {
    expect(normalizeQuery("  granola   import ")).toBe("granola import");
  });

  it("reads q from the address", () => {
    expect(parseSearchQuery("")).toBe("");
    expect(parseSearchQuery("q=Granola")).toBe("Granola");
    expect(parseSearchQuery(new URLSearchParams("q=%20log%20"))).toBe("log");
  });

  it("matches without caring about case", () => {
    expect(matchesQuery("Granola Import transcripts", "granola")).toBe(true);
    expect(matchesQuery("Granola Import transcripts", "missing")).toBe(false);
    expect(matchesQuery("Granola", "")).toBe(true);
  });
});
