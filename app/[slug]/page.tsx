import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FixInteractive } from "@/components/fix-interactive";
import { Shell } from "@/components/shell";
import { fixes, getFix, neighborsOf, tagLabels } from "@/content/fixes";

export function generateStaticParams() {
  return fixes.map((fix) => ({ slug: fix.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fix = getFix(slug);
  if (!fix) return {};
  return {
    title: fix.title,
    description: fix.problem,
    openGraph: {
      title: fix.title,
      description: fix.problem,
    },
    twitter: {
      card: "summary_large_image",
      title: fix.title,
      description: fix.problem,
    },
  };
}

export default async function FixPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fix = getFix(slug);
  if (!fix) notFound();
  const { prev, next } = neighborsOf(fixes, slug);

  return (
    <Shell disclaimer={fix.disclaimer}>
      <article>
        <div className="kicker-row">
          <p className="kicker">{fix.product}</p>
          <time className="time" dateTime={fix.date}>
            {fix.date}
          </time>
        </div>
        <h1 className="fix-title">{fix.title}</h1>
        <p className="disclaimer">{fix.disclaimer}</p>
        <ul className="tags">
          {tagLabels(fix).map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
        <p className="lede">{fix.problem}</p>
        <FixInteractive fix={fix} />
        <section className="section prose">
          <h2>The fix</h2>
          {fix.fix.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
        <section className="section">
          <h2>Principles</h2>
          <ol className="notes">
            {fix.principles.map((item, index) => (
              <li key={item.title} className="note-row">
                <span className="num">{index + 1}</span>
                <span>
                  <span className="item-title">{item.title}</span>
                  <span className="item-line">{item.line}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
        <section className="section">
          <h2>Principles applied</h2>
          <ul className="applied">
            {fix.applied.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
        {fix.figma ? (
          <p>
            <a className="file-link" href={fix.figma}>
              Figma
            </a>
          </p>
        ) : null}
        {fix.code ? (
          <p>
            <a className="file-link" href={fix.code}>
              Code
            </a>
          </p>
        ) : null}
        <nav className="pager" aria-label="Other fixes">
          {prev ? (
            <Link href={`/${prev.slug}`}>
              Previous
              <span>{prev.title}</span>
            </Link>
          ) : (
            <span className="pager-end">Previous</span>
          )}
          {next ? (
            <Link href={`/${next.slug}`} className="pager-next">
              Next
              <span>{next.title}</span>
            </Link>
          ) : (
            <span className="pager-end pager-next">Next</span>
          )}
        </nav>
      </article>
    </Shell>
  );
}
