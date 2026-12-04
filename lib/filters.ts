import {
  PROBLEM_TYPES,
  PRODUCT_TYPES,
  type ProblemId,
  type ProductId,
} from "@/content/types";

export type FilterGroup = "product" | "problem";

export type Filters = {
  products: ProductId[];
  problems: ProblemId[];
};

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

export function buildFilterQuery(filters: Filters): string {
  const params = new URLSearchParams();
  for (const id of filters.products) params.append("product", id);
  for (const id of filters.problems) params.append("problem", id);
  return params.toString();
}

export function filterPath(filters: Filters): string {
  const query = buildFilterQuery(filters);
  return query ? `/?${query}` : "/";
}

export function filterFixes<T extends { productTypes: readonly ProductId[]; problemTypes: readonly ProblemId[] }>(
  items: readonly T[],
  filters: Filters,
): T[] {
  return items.filter((item) => {
    const productOk =
      filters.products.length === 0 ||
      item.productTypes.some((id) => filters.products.includes(id));
    const problemOk =
      filters.problems.length === 0 ||
      item.problemTypes.some((id) => filters.problems.includes(id));
    return productOk && problemOk;
  });
}

export function fixCountLabel(count: number): string {
  return count === 1 ? "1 fix" : `${count} fixes`;
}
