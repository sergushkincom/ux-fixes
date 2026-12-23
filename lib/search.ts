export function normalizeQuery(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function parseSearchQuery(input: string | URLSearchParams): string {
  const params = typeof input === "string" ? new URLSearchParams(input) : input;
  return normalizeQuery(params.get("q") ?? "");
}

export function matchesQuery(text: string, query: string): boolean {
  const needle = normalizeQuery(query).toLowerCase();
  if (!needle) return true;
  return text.toLowerCase().includes(needle);
}

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}
