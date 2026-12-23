import { ANNOYANCE_STATUSES, type Annoyance, type AnnoyanceStatus } from "@/content/annoyances";
import { matchesQuery, normalizeQuery } from "@/lib/search";

export const LOG_FILTERS = [{ id: "all", label: "All" }, ...ANNOYANCE_STATUSES] as const;

export type LogFilter = (typeof LOG_FILTERS)[number]["id"];

export type LogSuggestion = {
  id: LogFilter;
  label: string;
  count: number;
};

const filterIds = new Set<string>(LOG_FILTERS.map((item) => item.id));

export function isLogFilter(value: string): value is LogFilter {
  return filterIds.has(value);
}

export function parseLogFilter(input: string | { get(name: string): string | null }): LogFilter {
  const value = typeof input === "string" ? new URLSearchParams(input).get("status") : input.get("status");
  if (value && isLogFilter(value)) return value;
  return "all";
}

export function logFiltersAreActive(filter: LogFilter, query = ""): boolean {
  return filter !== "all" || normalizeQuery(query).length > 0;
}

export function logFilterPath(filter: LogFilter, query = ""): string {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("status", filter);
  const q = normalizeQuery(query);
  if (q) params.set("q", q);
  const search = params.toString();
  return search ? `/log?${search}` : "/log";
}

export function logSearchText(item: Pick<Annoyance, "product" | "line">): string {
  return `${item.product} ${item.line}`;
}

export function searchAnnoyances(items: readonly Annoyance[], query = ""): Annoyance[] {
  return items.filter((item) => matchesQuery(logSearchText(item), query));
}

export function statusCounts(items: readonly Annoyance[]): Record<LogFilter, number> {
  const counts: Record<LogFilter, number> = {
    all: items.length,
    logged: 0,
    "breaking-down": 0,
    fixed: 0,
  };
  for (const item of items) counts[item.status] += 1;
  return counts;
}

export function filterAnnoyances(
  items: readonly Annoyance[],
  filter: LogFilter,
  query = "",
): Annoyance[] {
  const searched = searchAnnoyances(items, query);
  if (filter === "all") return searched;
  return searched.filter((item) => item.status === filter);
}

export function suggestedLogFilters(
  items: readonly Annoyance[],
  current: LogFilter,
  query = "",
): LogSuggestion[] {
  const counts = statusCounts(searchAnnoyances(items, query));
  return LOG_FILTERS.filter((item) => item.id !== current && counts[item.id] > 0).map((item) => ({
    id: item.id,
    label: item.label,
    count: counts[item.id],
  }));
}

export function logCountLabel(count: number): string {
  if (count === 0) return "Nothing in this status.";
  if (count === 1) return "1 line";
  return `${count} lines`;
}

// The link is real only when this line is fixed and that case is a page on the site.
export function fixHref(item: Annoyance, slugs: readonly string[]): string | undefined {
  if (item.status !== "fixed" || !item.slug) return undefined;
  if (!slugs.includes(item.slug)) return undefined;
  return `/${item.slug}`;
}

export type StatusStep = {
  id: AnnoyanceStatus;
  label: string;
  reached: boolean;
  current: boolean;
  linked: boolean;
};

export function statusSteps(status: AnnoyanceStatus): StatusStep[] {
  const index = ANNOYANCE_STATUSES.findIndex((item) => item.id === status);
  return ANNOYANCE_STATUSES.map((item, step) => ({
    id: item.id,
    label: item.label,
    reached: step <= index,
    current: step === index,
    linked: step < index,
  }));
}
