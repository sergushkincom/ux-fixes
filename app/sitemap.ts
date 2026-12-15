import type { MetadataRoute } from "next";
import { fixes } from "@/content/fixes";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: base, lastModified: "2026-12-04" },
    { url: `${base}/log`, lastModified: "2026-12-04" },
    ...fixes.map((fix) => ({
      url: `${base}/${fix.slug}`,
      lastModified: fix.date,
    })),
  ];
}

// Written once at build time into out/.
export const dynamic = "force-static";
