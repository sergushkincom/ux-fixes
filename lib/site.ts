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
 * 4. On Cloudflare Pages, the deployment URL (CF_PAGES_URL). Set
 *    NEXT_PUBLIC_SITE_URL there for the production domain.
 * 5. Locally, localhost.
 */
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
  if (pages) return `https://${stripHost(pages)}`;

  return "http://localhost:3000";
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
