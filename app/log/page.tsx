import { Suspense } from "react";
import type { Metadata } from "next";
import { LogBrowser, LogStatic } from "@/components/log-browser";
import { Shell } from "@/components/shell";
import { fixes } from "@/content/fixes";
import { homeDisclaimer } from "@/content/site";

export const metadata: Metadata = {
  title: "Annoyance log",
  description: "A running list of product annoyances, and the ones that became a fix.",
};

export default function LogPage() {
  const slugs = fixes.map((fix) => fix.slug);

  return (
    <Shell disclaimer={homeDisclaimer}>
      <h1 className="fix-title">Annoyance log</h1>
      <p className="log-intro">
        Things that get in the way in products I use. A fixed one links to the case.
      </p>
      <Suspense fallback={<LogStatic slugs={slugs} />}>
        <LogBrowser slugs={slugs} />
      </Suspense>
    </Shell>
  );
}
