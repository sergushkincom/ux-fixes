"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { annoyances, type Annoyance, type AnnoyanceStatus } from "@/content/annoyances";
import {
  LOG_FILTERS,
  filterAnnoyances,
  fixHref,
  logCountLabel,
  logFilterPath,
  parseLogFilter,
  statusCounts,
  statusSteps,
  type LogFilter,
} from "@/lib/log";

function StatusTrack({ status }: { status: AnnoyanceStatus }) {
  return (
    <ol className="status-track" aria-label="Status">
      {statusSteps(status).map((step) => (
        <li
          key={step.id}
          className={step.reached ? (step.linked ? "is-reached is-linked" : "is-reached") : undefined}
          aria-current={step.current ? "step" : undefined}
        >
          <span className="status-mark" aria-hidden="true" />
          <span>{step.label}{step.reached && !step.current ? <span className="sr-only">, done</span> : null}</span>
        </li>
      ))}
    </ol>
  );
}

function LogLines({ items, slugs }: { items: readonly Annoyance[]; slugs: readonly string[] }) {
  if (items.length === 0) {
    // [DENYS: the empty line, if you want different words]
    return <p className="log-empty">Nothing in this status.</p>;
  }

  return (
    <ol className="log">
      {items.map((item) => {
        const href = fixHref(item, slugs);
        const fixed = item.status === "fixed";
        return (
          <li key={`${item.date}-${item.product}`}>
            <time dateTime={item.date}>{item.date}</time>
            <span className="log-product">{item.product}</span>
            <div className="log-main">
              <p className="log-line">
                <span
                  className={fixed ? "log-line-text is-fixed" : "log-line-text"}
                  data-testid={fixed ? "log-strike" : undefined}
                >
                  {item.line}
                </span>
              </p>
              {href ? (
                <Link className="log-fix" href={href}>
                  See the fix
                  <span aria-hidden="true"> →</span>
                </Link>
              ) : null}
              <StatusTrack status={item.status} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function LogView({
  filter,
  slugs,
  onSelect,
}: {
  filter: LogFilter;
  slugs: readonly string[];
  onSelect: (filter: LogFilter) => void;
}) {
  const counts = statusCounts(annoyances);
  const shown = filterAnnoyances(annoyances, filter);

  return (
    <>
      <fieldset className="log-filters">
        <legend>Status</legend>
        <div className="chips" role="group" aria-label="Status">
          {LOG_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip"
              aria-pressed={filter === item.id}
              aria-label={`${item.label} ${counts[item.id]}`}
              onClick={() => onSelect(item.id)}
            >
              {item.label}
              <span className="chip-count">{counts[item.id]}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <p className="sr-only" aria-live="polite">
        {logCountLabel(shown.length)}
      </p>
      <LogLines items={shown} slugs={slugs} />
    </>
  );
}

export function LogStatic({ slugs }: { slugs: readonly string[] }) {
  return <LogView filter="all" slugs={slugs} onSelect={() => {}} />;
}

export function LogBrowser({ slugs }: { slugs: readonly string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filter = parseLogFilter(searchParams);

  return (
    <LogView
      filter={filter}
      slugs={slugs}
      onSelect={(next) => router.replace(logFilterPath(next), { scroll: false })}
    />
  );
}
