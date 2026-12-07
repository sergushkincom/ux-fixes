export const ANNOYANCE_STATUSES = [
  { id: "logged", label: "Logged" },
  { id: "breaking-down", label: "Breaking down" },
  { id: "fixed", label: "Fixed" },
] as const;

export type AnnoyanceStatus = (typeof ANNOYANCE_STATUSES)[number]["id"];

export type Annoyance = {
  date: string;
  product: string;
  line: string;
  status: AnnoyanceStatus;
  slug?: string;
};

// Add a line here. One real annoyance, no invented entries.
// When a case exists, set status to "fixed" and slug to the fix.
// The log shows "See the fix" only when that slug is a page on the site.
export const annoyances: readonly Annoyance[] = [
  {
    date: "2026-12-04",
    product: "Granola",
    line: "I open Import transcripts and the one path is buried in a chip row and three equal accordions.",
    status: "fixed",
    slug: "granola-import",
  },
];

export function statusLabel(status: AnnoyanceStatus): string {
  return ANNOYANCE_STATUSES.find((item) => item.id === status)?.label ?? status;
}
