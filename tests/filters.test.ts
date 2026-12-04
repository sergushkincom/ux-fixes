import { describe, expect, it } from "vitest";
import { fixes, neighborsOf } from "@/content/fixes";
import {
  buildFilterQuery,
  emptyFilters,
  filterFixes,
  fixCountLabel,
  parseFilterQuery,
  toggleFilter,
} from "@/lib/filters";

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
