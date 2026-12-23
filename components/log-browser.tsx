"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { QuickSearch } from "@/components/quick-search";
import { annoyances, type Annoyance, type AnnoyanceStatus } from "@/content/annoyances";
import {
  LOG_FILTERS,
  filterAnnoyances,
  fixHref,
  logCountLabel,
  logFilterPath,
  logFiltersAreActive,
  parseLogFilter,
  searchAnnoyances,
  statusCounts,
  statusSteps,
  suggestedLogFilters,
  type LogFilter,
  type LogSuggestion,
} from "@/lib/log";
import { parseSearchQuery } from "@/lib/search";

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

function LogLines({
  items,
  slugs,
  searchMiss,
  suggestions,
  onSuggest,
}: {
  items: readonly Annoyance[];
  slugs: readonly string[];
  searchMiss: boolean;
  suggestions: readonly LogSuggestion[];
  onSuggest: (filter: LogFilter) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="empty">
        {/* [DENYS: the empty line, if you want different words] */}
        <p className="log-empty">
          {searchMiss ? "Nothing matches this search." : "Nothing in this status."}
        </p>
        {suggestions.length > 0 ? (
          <>
            <p className="empty-lead">Try one of these instead</p>
            <div className="chips" role="group" aria-label="Suggested filters">
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip"
                  aria-label={`${item.label} ${item.count}`}
                  onClick={() => onSuggest(item.id)}
                >
                  {item.label}
                  <span className="chip-count">{item.count}</span>
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>
    );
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
  query,
  slugs,
  onSelect,
  onQuery,
  onSearchFocus,
  onSearchBlur,
  onReset,
}: {
  filter: LogFilter;
  query: string;
  slugs: readonly string[];
  onSelect: (filter: LogFilter) => void;
  onQuery: (value: string) => void;
  onSearchFocus?: () => void;
  onSearchBlur?: () => void;
  onReset: () => void;
}) {
  const searched = searchAnnoyances(annoyances, query);
  const counts = statusCounts(searched);
  const shown = filterAnnoyances(annoyances, filter, query);
  const searchMiss = query.trim().length > 0 && searched.length === 0;
  const suggestions = shown.length === 0 ? suggestedLogFilters(annoyances, filter, query) : [];

  return (
    <>
      <QuickSearch
        id="log-search"
        value={query}
        onChange={onQuery}
        onFocus={onSearchFocus}
        onBlur={onSearchBlur}
        placeholder="Product or annoyance"
      />
      <fieldset className="log-filters">
        <legend>Status</legend>
        <div className="chips" role="group" aria-label="Status">
          {LOG_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={counts[item.id] === 0 ? "chip is-zero" : "chip"}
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
      {logFiltersAreActive(filter, query) ? (
        <button type="button" className="text-button reset-filters" onClick={onReset}>
          Reset filters
        </button>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {searchMiss ? "Nothing matches this search." : logCountLabel(shown.length)}
      </p>
      <LogLines
        items={shown}
        slugs={slugs}
        searchMiss={searchMiss}
        suggestions={suggestions}
        onSuggest={onSelect}
      />
    </>
  );
}

export function LogStatic({ slugs }: { slugs: readonly string[] }) {
  return (
    <LogView
      filter="all"
      query=""
      slugs={slugs}
      onSelect={() => {}}
      onQuery={() => {}}
      onReset={() => {}}
    />
  );
}

export function LogBrowser({ slugs }: { slugs: readonly string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filter = parseLogFilter(searchParams);
  const urlQuery = parseSearchQuery(searchParams);
  const [query, setQuery] = useState(urlQuery);
  const [typing, setTyping] = useState(false);
  const [seenUrlQuery, setSeenUrlQuery] = useState(urlQuery);
  if (urlQuery !== seenUrlQuery) {
    setSeenUrlQuery(urlQuery);
    if (!typing) setQuery(urlQuery);
  }

  function write(nextFilter: LogFilter, nextQuery: string) {
    router.replace(logFilterPath(nextFilter, nextQuery), { scroll: false });
  }

  return (
    <LogView
      filter={filter}
      query={query}
      slugs={slugs}
      onSelect={(next) => write(next, query)}
      onQuery={(value) => {
        setQuery(value);
        write(filter, value);
      }}
      onSearchFocus={() => setTyping(true)}
      onSearchBlur={() => setTyping(false)}
      onReset={() => {
        setQuery("");
        setTyping(false);
        write("all", "");
      }}
    />
  );
}
