import { ANNOYANCE_STATUSES, type Annoyance, type AnnoyanceStatus } from "@/content/annoyances";

export const LOG_FILTERS = [{ id: "all", label: "All" }, ...ANNOYANCE_STATUSES] as const;

export type LogFilter = (typeof LOG_FILTERS)[number]["id"];

const filterIds = new Set<string>(LOG_FILTERS.map((item) => item.id));

export function isLogFilter(value: string): value is LogFilter {
  return filterIds.has(value);
}

export function parseLogFilter(input: string | { get(name: string): string | null }): LogFilter {
  const value = typeof input === "string" ? new URLSearchParams(input).get("status") : input.get("status");
  if (value && isLogFilter(value)) return value;
  return "all";
}

export function logFilterPath(filter: LogFilter): string {
  if (filter === "all") return "/log";
  return `/log?status=${filter}`;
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

export function filterAnnoyances(items: readonly Annoyance[], filter: LogFilter): Annoyance[] {
  if (filter === "all") return [...items];
  return items.filter((item) => item.status === filter);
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
