import { fixes } from "@/content/fixes";
import { fixOg } from "@/lib/og";

// The share card for one fix, written to out/<slug>/og.png at build time.
// It is a route handler and not opengraph-image.tsx because a static export
// cannot combine generateImageMetadata (the per-fix alt text) with a dynamic
// [slug]; the page metadata links this file and carries the alt instead.
export const dynamic = "force-static";

export function generateStaticParams() {
  return fixes.map((fix) => ({ slug: fix.slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  return fixOg(slug);
}
