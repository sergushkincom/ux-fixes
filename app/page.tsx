import { Suspense } from "react";
import { FixBrowser, UnfilteredHome } from "@/components/fix-browser";
import { Shell } from "@/components/shell";
import { homeDisclaimer, homeIntro, homeIntroNote } from "@/content/site";

export default function HomePage() {
  return (
    <Shell home disclaimer={homeDisclaimer}>
      <p className="intro">{homeIntro}</p>
      <p className="note">{homeIntroNote}</p>
      <p className="disclaimer">{homeDisclaimer}</p>
      <Suspense fallback={<UnfilteredHome />}>
        <FixBrowser />
      </Suspense>
    </Shell>
  );
}
