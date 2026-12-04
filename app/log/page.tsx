import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/shell";
import { annoyances, statusLabel } from "@/content/annoyances";
import { homeDisclaimer } from "@/content/site";

export const metadata: Metadata = {
  title: "Annoyance log",
  description: "A running list of product annoyances, and the ones that became a fix.",
};

export default function LogPage() {
  return (
    <Shell disclaimer={homeDisclaimer}>
      <h1 className="fix-title">Annoyance log</h1>
      <p className="log-intro">
        Things that get in the way in products I use. A fixed one links to the case.
      </p>
      <ol className="log">
        {annoyances.map((item) => (
          <li key={`${item.date}-${item.product}`}>
            <time dateTime={item.date}>{item.date}</time>
            <span className="log-product">{item.product}</span>
            {item.status === "fixed" && item.slug ? (
              <Link className="log-line" href={`/${item.slug}`}>
                {item.line}
              </Link>
            ) : (
              <span className="log-line">{item.line}</span>
            )}
            <span className="log-status">{statusLabel(item.status)}</span>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
