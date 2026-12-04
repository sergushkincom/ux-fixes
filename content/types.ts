export const PRODUCT_TYPES = [
  { id: "saas", label: "SaaS" },
  { id: "ai-tools", label: "AI tools" },
  { id: "dev-tools", label: "Dev tools" },
  { id: "productivity", label: "Productivity" },
] as const;

export const PROBLEM_TYPES = [
  { id: "navigation", label: "Navigation" },
  { id: "onboarding", label: "Onboarding" },
  { id: "integrations", label: "Integrations" },
  { id: "empty-states", label: "Empty states" },
] as const;

export type ProductId = (typeof PRODUCT_TYPES)[number]["id"];
export type ProblemId = (typeof PROBLEM_TYPES)[number]["id"];

export type FixImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type Media = {
  src: string;
  alt: string;
  poster?: string;
  width?: number;
  height?: number;
};

export type Pin = {
  n: number;
  title: string;
  line: string;
  x: number;
  y: number;
  media?: Media;
};

export type Principle = {
  title: string;
  line: string;
};

export type Fix = {
  slug: string;
  product: string;
  title: string;
  date: string;
  problem: string;
  annoyance: string;
  disclaimer: string;
  productTypes: ProductId[];
  problemTypes: ProblemId[];
  pins: Pin[];
  fix: string[];
  principles: Principle[];
  applied: string[];
  productUrl?: string;
  media?: Media;
  figma?: string;
  code?: string;
  before: FixImage;
  after: FixImage;
};
