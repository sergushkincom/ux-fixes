/**
 * The absolute origin used for metadata, the sitemap and robots.txt.
 *
 * Order:
 * 1. NEXT_PUBLIC_SITE_URL, when set by hand.
 * 2. On a production build on Vercel, the project's production domain
 *    (VERCEL_PROJECT_PRODUCTION_URL). VERCEL_URL is the per-deployment
 *    address, which sits behind Vercel's login, so link previews and
 *    crawlers cannot load images from it.
 * 3. On a preview build, the deployment URL.
 * 4. On a Cloudflare Pages preview branch, the deployment URL (CF_PAGES_URL).
 * 5. Any other production build, the public address. This covers main on
 *    Cloudflare and a build uploaded by hand, which has no host variables.
 * 6. In development, localhost.
 */
export const PRODUCTION_URL = "https://ux-fixes.sergushkin.dev";

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (process.env.VERCEL_ENV === "production" && production) {
    return `https://${stripHost(production)}`;
  }

  const vercel = process.env.VERCEL_URL;
  if (vercel) return `https://${stripHost(vercel)}`;

  const pages = process.env.CF_PAGES_URL;
  if (pages && process.env.CF_PAGES_BRANCH !== "main") return `https://${stripHost(pages)}`;

  return process.env.NODE_ENV === "production" ? PRODUCTION_URL : "http://localhost:3000";
}

function stripHost(value: string): string {
  return value.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

// Static share card in public/. Crawlers load this file; nothing is drawn on a visit.
export const shareImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "UX fixes",
  type: "image/png",
};
