import type { ReactNode } from "react";
import Link from "next/link";
import { homeDisclaimer } from "@/content/site";

export function Shell({
  home = false,
  disclaimer,
  children,
}: {
  home?: boolean;
  disclaimer: string;
  children: ReactNode;
}) {
  const mark = (
    <Link href="/" className="mark">
      UX fixes
    </Link>
  );

  return (
    <div className="page">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="header">
        {home ? <h1>{mark}</h1> : mark}
      </header>
      <main id="content">{children}</main>
      <footer className="footer">
        <p>{disclaimer}</p>
        <p className="copy">© 2026 sergushkin.com</p>
      </footer>
    </div>
  );
}

export function NotFoundShell() {
  return (
    <Shell disclaimer={homeDisclaimer}>
      <h1 className="fix-title">Not found</h1>
      <p className="lede">That page isn’t here.</p>
      <p>
        <Link href="/">Back to the list</Link>
      </p>
    </Shell>
  );
}
