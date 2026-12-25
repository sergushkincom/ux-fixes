import { ArrowUpRight, BookOpen } from "lucide-react";
import type { ReactNode } from "react";

const repo = "https://github.com/sergushkincom/ux-fixes";

/** GitHub's mark (Octicons, MIT). Lucide no longer ships brand icons. */
function GitHubMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="footer-icon">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

const links: { label: string; href: string; icon: ReactNode }[] = [
  { label: "GitHub", href: repo, icon: <GitHubMark /> },
  { label: "README", href: `${repo}#readme`, icon: <BookOpen aria-hidden="true" size={14} /> },
];

export function SiteFooter() {
  return (
    <footer className="footer">
      <p className="footer-note">MIT licensed · Design prototype</p>
      <nav className="footer-links" aria-label="About this project">
        {links.map((item) => (
          <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer">
            {item.icon}
            {item.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
        <a className="footer-built" href="https://sergushkin.dev" target="_blank" rel="noopener noreferrer">
          <span>
            Built by <span className="footer-name">Denys Sergushkin</span>
          </span>
          <ArrowUpRight aria-hidden="true" size={12} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </nav>
    </footer>
  );
}
