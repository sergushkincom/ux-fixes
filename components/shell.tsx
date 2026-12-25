import type { ReactNode } from "react";
import { Github } from "lucide-react";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { Wordmark } from "@/components/wordmark";

export function Shell({
  home = false,
  children,
}: {
  home?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="site">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <Wordmark />
          <nav className="top-links" aria-label="Site">
            <Link href="/log" className="log-link">
              Annoyance log
            </Link>
            <a
              className="github-link"
              href="https://github.com/sergushkincom/ux-fixes"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github size={16} strokeWidth={1.75} aria-hidden="true" />
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </nav>
        </div>
      </header>
      <div className="page">
        <main id="content">
          {home ? <h1 className="home-title">UX fixes</h1> : null}
          {children}
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}

export function NotFoundShell() {
  return (
    <Shell>
      <h1 className="fix-title">Not found</h1>
      <p className="lede">That page isn’t here.</p>
      <p>
        <Link href="/">Back to the list</Link>
      </p>
    </Shell>
  );
}
