import { getFix } from "@/content/fixes";
import { fixOg, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";

export async function generateImageMetadata({
  params,
}: {
  params?: Promise<{ slug?: string }>;
}) {
  const resolved = params ? await params : {};
  const fix = resolved.slug ? getFix(resolved.slug) : undefined;
  return [
    {
      id: "card",
      alt: fix ? `${fix.product} — ${fix.title}` : "UX fix",
      size: ogSize,
      contentType: "image/png",
    },
  ];
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return fixOg(slug);
}
