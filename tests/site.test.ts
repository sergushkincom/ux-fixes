import { afterEach, describe, expect, it, vi } from "vitest";
import { siteUrl } from "@/lib/site";

describe("siteUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  function stub(env: Record<string, string>) {
    for (const key of [
      "NEXT_PUBLIC_SITE_URL",
      "VERCEL_ENV",
      "VERCEL_PROJECT_PRODUCTION_URL",
      "VERCEL_URL",
      "CF_PAGES_URL",
    ]) {
      vi.stubEnv(key, env[key] ?? "");
    }
  }

  it("prefers an explicit site URL", () => {
    stub({
      NEXT_PUBLIC_SITE_URL: "https://example.com/",
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "ux-fixes.vercel.app",
    });
    expect(siteUrl()).toBe("https://example.com");
  });

  it("uses the production domain on a production build", () => {
    stub({
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "ux-fixes.vercel.app",
      VERCEL_URL: "ux-fixes-abc123-team.vercel.app",
    });
    expect(siteUrl()).toBe("https://ux-fixes.vercel.app");
  });

  it("uses the deployment URL on a preview build", () => {
    stub({
      VERCEL_ENV: "preview",
      VERCEL_PROJECT_PRODUCTION_URL: "ux-fixes.vercel.app",
      VERCEL_URL: "ux-fixes-abc123-team.vercel.app",
    });
    expect(siteUrl()).toBe("https://ux-fixes-abc123-team.vercel.app");
  });

  it("uses the Cloudflare Pages deployment URL", () => {
    stub({ CF_PAGES_URL: "https://abc123.ux-fixes.pages.dev" });
    expect(siteUrl()).toBe("https://abc123.ux-fixes.pages.dev");
  });

  it("falls back to localhost", () => {
    stub({});
    expect(siteUrl()).toBe("http://localhost:3000");
  });
});
