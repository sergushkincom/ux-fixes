import { describe, expect, it } from "vitest";
import { fixes, neighborsOf } from "@/content/fixes";
import {
  buildFilterQuery,
  emptyFilters,
  FILTERS_FROM,
  filterFixes,
  filtersAreActive,
  filtersFromSuggestion,
  fixCountLabel,
  hasEnoughToFilter,
  parseFilterQuery,
  problemFilterCounts,
  productFilterCounts,
  suggestedFixFilters,
  toggleFilter,
} from "@/lib/filters";
import { parseSearchQuery } from "@/lib/search";

describe("hasEnoughToFilter", () => {
  it("brings search and filters back once the list reaches the threshold", () => {
    expect(hasEnoughToFilter(1)).toBe(false);
    expect(hasEnoughToFilter(FILTERS_FROM - 1)).toBe(false);
    expect(hasEnoughToFilter(FILTERS_FROM)).toBe(true);
  });
});

describe("parseFilterQuery", () => {
  it("returns nothing selected when the query is empty", () => {
    expect(parseFilterQuery("")).toEqual(emptyFilters);
  });

  it("keeps known values and drops the rest", () => {
    expect(parseFilterQuery("product=ai-tools&product=nope&problem=integrations")).toEqual({
      products: ["ai-tools"],
      problems: ["integrations"],
    });
  });

  it("accepts comma-separated values", () => {
    expect(parseFilterQuery("product=saas,ai-tools&problem=onboarding,navigation")).toEqual({
      products: ["saas", "ai-tools"],
      problems: ["navigation", "onboarding"],
    });
  });

  it("orders values the way the filters are listed", () => {
    expect(parseFilterQuery("problem=empty-states&problem=navigation&product=productivity")).toEqual({
      products: ["productivity"],
      problems: ["navigation", "empty-states"],
    });
  });
});

describe("toggleFilter", () => {
  it("adds, then removes, a chip", () => {
    const once = toggleFilter(emptyFilters, "product", "ai-tools");
    expect(once.products).toEqual(["ai-tools"]);
    expect(toggleFilter(once, "product", "ai-tools").products).toEqual([]);
  });

  it("ignores an unknown id", () => {
    expect(toggleFilter(emptyFilters, "problem", "layout")).toEqual(emptyFilters);
  });
});

describe("buildFilterQuery", () => {
  it("builds a shareable query", () => {
    const filters = toggleFilter(
      toggleFilter(emptyFilters, "product", "ai-tools"),
      "problem",
      "integrations",
    );
    expect(buildFilterQuery(filters)).toBe("product=ai-tools&problem=integrations");
  });

  it("keeps the search text in the query", () => {
    expect(buildFilterQuery(emptyFilters, " granola ")).toBe("q=granola");
    expect(parseSearchQuery("q=granola&product=saas")).toBe("granola");
  });
});

describe("filterFixes", () => {
  it("returns every fix when nothing is selected", () => {
    expect(filterFixes(fixes, emptyFilters)).toHaveLength(fixes.length);
  });

  it("matches any selected tag inside a group", () => {
    const filters = parseFilterQuery("product=saas&product=ai-tools");
    expect(filterFixes(fixes, filters).map((fix) => fix.slug)).toEqual(["granola-import"]);
  });

  it("requires both groups to match", () => {
    const miss = parseFilterQuery("product=ai-tools&problem=navigation");
    expect(filterFixes(fixes, miss)).toEqual([]);
    const hit = parseFilterQuery("product=ai-tools&problem=integrations");
    expect(filterFixes(fixes, hit)).toHaveLength(1);
    const onboarding = parseFilterQuery("problem=onboarding");
    expect(filterFixes(fixes, onboarding)).toHaveLength(1);
  });

  it("labels the count", () => {
    expect(fixCountLabel(0)).toBe("0 fixes");
    expect(fixCountLabel(1)).toBe("1 fix");
    expect(fixCountLabel(2)).toBe("2 fixes");
  });

  it("matches a search against the product and the problem", () => {
    expect(filterFixes(fixes, emptyFilters, "granola").map((fix) => fix.slug)).toEqual([
      "granola-import",
    ]);
    expect(filterFixes(fixes, emptyFilters, "accordions")).toHaveLength(1);
    expect(filterFixes(fixes, emptyFilters, "missing")).toEqual([]);
    expect(filterFixes(fixes, parseFilterQuery("product=saas"), "granola")).toEqual([]);
  });
});

describe("filter counts", () => {
  it("counts each chip against the other group and the search", () => {
    expect(productFilterCounts(fixes, emptyFilters)).toMatchObject({
      saas: 0,
      "ai-tools": 1,
      "dev-tools": 0,
      productivity: 1,
    });
    expect(problemFilterCounts(fixes, emptyFilters)).toMatchObject({
      navigation: 0,
      onboarding: 1,
      integrations: 1,
      "empty-states": 0,
    });
    expect(productFilterCounts(fixes, parseFilterQuery("problem=navigation"))["ai-tools"]).toBe(0);
    expect(problemFilterCounts(fixes, emptyFilters, "granola").integrations).toBe(1);
    expect(problemFilterCounts(fixes, emptyFilters, "missing").integrations).toBe(0);
  });

  it("suggests tags that still have a match", () => {
    expect(suggestedFixFilters(fixes).map((item) => item.label)).toEqual([
      "AI tools",
      "Productivity",
      "Onboarding",
      "Integrations",
    ]);
    expect(suggestedFixFilters(fixes, "missing")).toEqual([]);
    expect(filtersFromSuggestion({ group: "product", id: "ai-tools", label: "AI tools", count: 1 })).toEqual({
      products: ["ai-tools"],
      problems: [],
    });
    expect(filtersAreActive(emptyFilters)).toBe(false);
    expect(filtersAreActive(emptyFilters, "granola")).toBe(true);
    expect(filtersAreActive(parseFilterQuery("product=saas"))).toBe(true);
  });
});

describe("neighborsOf", () => {
  const items = [{ slug: "a" }, { slug: "b" }, { slug: "c" }];

  it("finds the previous and next fix", () => {
    expect(neighborsOf(items, "b")).toEqual({ prev: { slug: "a" }, next: { slug: "c" } });
  });

  it("has no neighbors when a slug is alone", () => {
    expect(neighborsOf(fixes, "granola-import")).toEqual({
      prev: undefined,
      next: undefined,
    });
  });
});
