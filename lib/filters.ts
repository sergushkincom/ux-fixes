import {
  PROBLEM_TYPES,
  PRODUCT_TYPES,
  type ProblemId,
  type ProductId,
} from "@/content/types";
import { matchesQuery, normalizeQuery } from "@/lib/search";

export type FilterGroup = "product" | "problem";

export type Filters = {
  products: ProductId[];
  problems: ProblemId[];
};

export type FixSearchItem = {
  product: string;
  title: string;
  annoyance: string;
  problem: string;
  productTypes: readonly ProductId[];
  problemTypes: readonly ProblemId[];
};

export type FilterSuggestion = {
  group: FilterGroup;
  id: ProductId | ProblemId;
  label: string;
  count: number;
};

/** The home page shows search and filters from this many fixes. Below it, each fix gets a large before and after. */
export const FILTERS_FROM = 5;

export function hasEnoughToFilter(count: number): boolean {
  return count >= FILTERS_FROM;
}

export const emptyFilters: Filters = { products: [], problems: [] };

const productIds = PRODUCT_TYPES.map((item) => item.id);
const problemIds = PROBLEM_TYPES.map((item) => item.id);

const productSet = new Set<string>(productIds);
const problemSet = new Set<string>(problemIds);

export function isProductId(value: string): value is ProductId {
  return productSet.has(value);
}

export function isProblemId(value: string): value is ProblemId {
  return problemSet.has(value);
}

function readValues(params: URLSearchParams, key: string): string[] {
  return params
    .getAll(key)
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);
}

function keepOrder<T extends string>(values: readonly string[], order: readonly T[]): T[] {
  const present = new Set(values);
  return order.filter((id) => present.has(id));
}

export function parseFilterQuery(input: string | URLSearchParams): Filters {
  const params = typeof input === "string" ? new URLSearchParams(input) : input;
  return {
    products: keepOrder(readValues(params, "product").filter(isProductId), productIds),
    problems: keepOrder(readValues(params, "problem").filter(isProblemId), problemIds),
  };
}

function toggleValue<T extends string>(current: readonly T[], id: T, order: readonly T[]): T[] {
  const next = new Set(current);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return order.filter((item) => next.has(item));
}

export function toggleFilter(filters: Filters, group: FilterGroup, id: string): Filters {
  if (group === "product") {
    if (!isProductId(id)) return filters;
    return { ...filters, products: toggleValue(filters.products, id, productIds) };
  }
  if (!isProblemId(id)) return filters;
  return { ...filters, problems: toggleValue(filters.problems, id, problemIds) };
}

export function filtersAreActive(filters: Filters, query = ""): boolean {
  return filters.products.length > 0 || filters.problems.length > 0 || normalizeQuery(query).length > 0;
}

export function buildFilterQuery(filters: Filters, query = ""): string {
  const params = new URLSearchParams();
  for (const id of filters.products) params.append("product", id);
  for (const id of filters.problems) params.append("problem", id);
  const q = normalizeQuery(query);
  if (q) params.set("q", q);
  return params.toString();
}

export function filterPath(filters: Filters, query = ""): string {
  const params = buildFilterQuery(filters, query);
  return params ? `/?${params}` : "/";
}

export function fixSearchText(item: Pick<FixSearchItem, "product" | "title" | "annoyance" | "problem">): string {
  return [item.product, item.title, item.annoyance, item.problem].join(" ");
}

export function filterFixes<T extends FixSearchItem>(
  items: readonly T[],
  filters: Filters,
  query = "",
): T[] {
  return items.filter((item) => {
    const productOk =
      filters.products.length === 0 ||
      item.productTypes.some((id) => filters.products.includes(id));
    const problemOk =
      filters.problems.length === 0 ||
      item.problemTypes.some((id) => filters.problems.includes(id));
    return productOk && problemOk && matchesQuery(fixSearchText(item), query);
  });
}

export function productFilterCounts<T extends FixSearchItem>(
  items: readonly T[],
  filters: Filters,
  query = "",
): Record<ProductId, number> {
  const counts = Object.fromEntries(productIds.map((id) => [id, 0])) as Record<ProductId, number>;
  for (const id of productIds) {
    counts[id] = filterFixes(items, { products: [id], problems: filters.problems }, query).length;
  }
  return counts;
}

export function problemFilterCounts<T extends FixSearchItem>(
  items: readonly T[],
  filters: Filters,
  query = "",
): Record<ProblemId, number> {
  const counts = Object.fromEntries(problemIds.map((id) => [id, 0])) as Record<ProblemId, number>;
  for (const id of problemIds) {
    counts[id] = filterFixes(items, { products: filters.products, problems: [id] }, query).length;
  }
  return counts;
}

export function suggestedFixFilters<T extends FixSearchItem>(
  items: readonly T[],
  query = "",
): FilterSuggestion[] {
  const matching = filterFixes(items, emptyFilters, query);
  const suggestions: FilterSuggestion[] = [];
  for (const item of PRODUCT_TYPES) {
    const count = matching.filter((fix) => fix.productTypes.includes(item.id)).length;
    if (count > 0) suggestions.push({ group: "product", id: item.id, label: item.label, count });
  }
  for (const item of PROBLEM_TYPES) {
    const count = matching.filter((fix) => fix.problemTypes.includes(item.id)).length;
    if (count > 0) suggestions.push({ group: "problem", id: item.id, label: item.label, count });
  }
  return suggestions;
}

export function filtersFromSuggestion(suggestion: FilterSuggestion): Filters {
  if (suggestion.group === "product" && isProductId(suggestion.id)) {
    return { products: [suggestion.id], problems: [] };
  }
  if (suggestion.group === "problem" && isProblemId(suggestion.id)) {
    return { products: [], problems: [suggestion.id] };
  }
  return emptyFilters;
}

export function fixCountLabel(count: number): string {
  return count === 1 ? "1 fix" : `${count} fixes`;
}
