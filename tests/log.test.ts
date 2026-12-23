import { describe, expect, it } from "vitest";
import { annoyances } from "@/content/annoyances";
import { fixes } from "@/content/fixes";
import {
  LOG_FILTERS,
  filterAnnoyances,
  fixHref,
  logCountLabel,
  logFilterPath,
  logFiltersAreActive,
  parseLogFilter,
  searchAnnoyances,
  statusCounts,
  statusSteps,
  suggestedLogFilters,
} from "@/lib/log";

const slugs = fixes.map((fix) => fix.slug);

describe("annoyance log", () => {
  it("lists the statuses and keeps the lines that already exist", () => {
    expect(LOG_FILTERS.map((item) => item.label)).toEqual([
      "All",
      "Logged",
      "Breaking down",
      "Fixed",
    ]);
    expect(annoyances).toHaveLength(1);
    expect(annoyances[0]).toMatchObject({
      status: "fixed",
      slug: "granola-import",
    });
    expect(statusCounts(annoyances)).toEqual({
      all: 1,
      logged: 0,
      "breaking-down": 0,
      fixed: 1,
    });
  });

  it("links a fixed line only when that case is on the site", () => {
    expect(fixHref(annoyances[0], slugs)).toBe("/granola-import");
    expect(fixHref({ ...annoyances[0], slug: "not-a-page" }, slugs)).toBeUndefined();
    expect(fixHref({ ...annoyances[0], slug: undefined }, slugs)).toBeUndefined();
    expect(fixHref({ ...annoyances[0], status: "logged" }, slugs)).toBeUndefined();
    expect(fixHref({ ...annoyances[0], status: "breaking-down" }, slugs)).toBeUndefined();
  });

  it("filters by status and ignores an unknown query", () => {
    expect(filterAnnoyances(annoyances, "all")).toHaveLength(1);
    expect(filterAnnoyances(annoyances, "fixed")).toHaveLength(1);
    expect(filterAnnoyances(annoyances, "logged")).toEqual([]);
    expect(filterAnnoyances(annoyances, "breaking-down")).toEqual([]);
    expect(parseLogFilter("")).toBe("all");
    expect(parseLogFilter("status=fixed")).toBe("fixed");
    expect(parseLogFilter("status=breaking-down")).toBe("breaking-down");
    expect(parseLogFilter("status=nope")).toBe("all");
    expect(parseLogFilter(new URLSearchParams("status=logged"))).toBe("logged");
    expect(logFilterPath("all")).toBe("/log");
    expect(logFilterPath("breaking-down")).toBe("/log?status=breaking-down");
    expect(logFilterPath("all", "granola")).toBe("/log?q=granola");
    expect(logFilterPath("fixed", "granola")).toBe("/log?status=fixed&q=granola");
  });

  it("searches by product and the annoyance line", () => {
    expect(searchAnnoyances(annoyances, "granola")).toHaveLength(1);
    expect(searchAnnoyances(annoyances, "accordions")).toHaveLength(1);
    expect(searchAnnoyances(annoyances, "missing")).toEqual([]);
    expect(filterAnnoyances(annoyances, "fixed", "granola")).toHaveLength(1);
    expect(filterAnnoyances(annoyances, "logged", "granola")).toEqual([]);
    expect(statusCounts(searchAnnoyances(annoyances, "missing"))).toEqual({
      all: 0,
      logged: 0,
      "breaking-down": 0,
      fixed: 0,
    });
  });

  it("suggests a status that still has a line", () => {
    expect(suggestedLogFilters(annoyances, "logged").map((item) => item.id)).toEqual(["all", "fixed"]);
    expect(suggestedLogFilters(annoyances, "all", "missing")).toEqual([]);
    expect(logFiltersAreActive("all")).toBe(false);
    expect(logFiltersAreActive("logged")).toBe(true);
    expect(logFiltersAreActive("all", "granola")).toBe(true);
  });

  it("fills the track up to the current step", () => {
    expect(statusSteps("logged").map((step) => [step.label, step.reached, step.current, step.linked])).toEqual([
      ["Logged", true, true, false],
      ["Breaking down", false, false, false],
      ["Fixed", false, false, false],
    ]);
    expect(statusSteps("breaking-down").map((step) => step.reached)).toEqual([true, true, false]);
    expect(statusSteps("breaking-down").map((step) => step.linked)).toEqual([true, false, false]);
    expect(statusSteps("fixed").map((step) => step.reached)).toEqual([true, true, true]);
    expect(statusSteps("fixed").find((step) => step.current)?.id).toBe("fixed");
  });

  it("labels the visible count", () => {
    expect(logCountLabel(0)).toBe("Nothing in this status.");
    expect(logCountLabel(1)).toBe("1 line");
    expect(logCountLabel(2)).toBe("2 lines");
  });
});
