import type { Fix } from "@/content/types";
import granolaImport from "@/content/fixes/granola-import";

export const fixes: readonly Fix[] = [granolaImport];

export function getFix(slug: string): Fix | undefined {
  return fixes.find((fix) => fix.slug === slug);
}

export function neighborsOf<T extends { slug: string }>(
  items: readonly T[],
  slug: string,
): { prev?: T; next?: T } {
  const index = items.findIndex((item) => item.slug === slug);
  if (index === -1) return {};
  return {
    prev: index > 0 ? items[index - 1] : undefined,
    next: index < items.length - 1 ? items[index + 1] : undefined,
  };
}

export function tagLabels(fix: Fix): string[] {
  const products = fix.productTypes.map(
    (id) => PRODUCT_LABELS[id],
  );
  const problems = fix.problemTypes.map((id) => PROBLEM_LABELS[id]);
  return [...products, ...problems];
}

const PRODUCT_LABELS = {
  saas: "SaaS",
  "ai-tools": "AI tools",
  "dev-tools": "Dev tools",
  productivity: "Productivity",
} as const;

const PROBLEM_LABELS = {
  navigation: "Navigation",
  onboarding: "Onboarding",
  integrations: "Integrations",
  "empty-states": "Empty states",
} as const;
