"use client";

import Link from "next/link";
import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { QuickSearch } from "@/components/quick-search";
import { fixes, tagLabels } from "@/content/fixes";
import type { Fix, FixImage, ProblemId, ProductId } from "@/content/types";
import { PROBLEM_TYPES, PRODUCT_TYPES } from "@/content/types";
import {
  emptyFilters,
  filterFixes,
  filterPath,
  filtersAreActive,
  filtersFromSuggestion,
  fixCountLabel,
  hasEnoughToFilter,
  isProblemId,
  isProductId,
  parseFilterQuery,
  problemFilterCounts,
  productFilterCounts,
  suggestedFixFilters,
  toggleFilter,
  type FilterGroup,
  type FilterSuggestion,
  type Filters,
} from "@/lib/filters";
import { parseSearchQuery } from "@/lib/search";

function FilterBar({
  filters,
  productCounts,
  problemCounts,
  onToggle,
}: {
  filters: Filters;
  productCounts: Record<ProductId, number>;
  problemCounts: Record<ProblemId, number>;
  onToggle: (group: FilterGroup, id: string) => void;
}) {
  return (
    <div className="filters">
      <fieldset>
        <legend>Product type</legend>
        <div className="chips" role="group" aria-label="Product type">
          {PRODUCT_TYPES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={productCounts[item.id] === 0 ? "chip is-zero" : "chip"}
              aria-pressed={filters.products.includes(item.id)}
              aria-label={`${item.label} ${productCounts[item.id]}`}
              onClick={() => onToggle("product", item.id)}
            >
              {item.label}
              <span className="chip-count">{productCounts[item.id]}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Problem type</legend>
        <div className="chips" role="group" aria-label="Problem type">
          {PROBLEM_TYPES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={problemCounts[item.id] === 0 ? "chip is-zero" : "chip"}
              aria-pressed={filters.problems.includes(item.id)}
              aria-label={`${item.label} ${problemCounts[item.id]}`}
              onClick={() => onToggle("problem", item.id)}
            >
              {item.label}
              <span className="chip-count">{problemCounts[item.id]}</span>
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function ProductName({ fix }: { fix: Fix }) {
  if (!fix.productUrl) return <p className="product">{fix.product}</p>;
  return (
    <a
      className="product product-url"
      href={fix.productUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {fix.product}
      <span aria-hidden="true"> ↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Still({
  image,
  priority,
}: {
  image: FixImage;
  priority?: "high" | "low" | "auto";
}) {
  const stem = image.src.endsWith(".png") ? image.src.slice(0, -4) : "";
  return (
    <picture>
      {stem ? (
        <>
          <source srcSet={`${stem}.avif`} type="image/avif" />
          <source srcSet={`${stem}.webp`} type="image/webp" />
        </>
      ) : null}
      {/* Avif and webp are already in public/. This card does not call the image optimizer. */}
      <img
        src={image.src}
        alt=""
        width={image.width}
        height={image.height}
        decoding="async"
        draggable={false}
        loading={priority === "low" ? "lazy" : "eager"}
        fetchPriority={priority}
      />
    </picture>
  );
}

function coarsePointer() {
  return window.matchMedia("(hover: none), (pointer: coarse)").matches;
}

function CardText({ fix }: { fix: Fix }) {
  return (
    <div>
      <h2 className="card-title">{fix.title}</h2>
      <p className="problem">{fix.annoyance}</p>
      <ul className="tags">
        {tagLabels(fix).map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
    </div>
  );
}

function FixCard({ fix, priority }: { fix: Fix; priority?: boolean }) {
  const [showAfter, setShowAfter] = useState(false);
  const [touch, setTouch] = useState(false);
  const gesture = useRef<{ x: number; y: number; thumb: boolean } | null>(null);

  function onPointerDown(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === "mouse" && touch) {
      setTouch(false);
      setShowAfter(false);
    }
    if (event.pointerType !== "touch" || !event.isPrimary) {
      gesture.current = null;
      return;
    }
    const target = event.target;
    const onThumb = target instanceof Element && Boolean(target.closest("[data-testid=card-thumb]"));
    gesture.current = { x: event.clientX, y: event.clientY, thumb: onThumb };
    if (onThumb) setTouch(true);
  }

  function onPointerMove(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || !touch) return;
    setTouch(false);
    setShowAfter(false);
  }

  // The card stays one link. A mouse click, a modified click, and Enter open the fix.
  // A touch on the thumbnail only flips the preview, so the title still opens on the first tap.
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    const start = gesture.current;
    gesture.current = null;
    if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    const target = event.target;
    const onThumb = target instanceof Element && Boolean(target.closest("[data-testid=card-thumb]"));
    if (!onThumb) return;
    const touched = Boolean(start?.thumb);
    if (!touched && !coarsePointer()) return;
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) return;
    event.preventDefault();
    setShowAfter((value) => !value);
  }

  return (
    <li className={touch ? "card is-touch" : "card"}>
      <ProductName fix={fix} />
      <Link
        href={`/${fix.slug}`}
        className="card-link"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerCancel={() => {
          gesture.current = null;
        }}
        onClick={onClick}
      >
        <CardText fix={fix} />
        <div
          className={showAfter ? "thumb is-after" : "thumb"}
          data-testid="card-thumb"
          aria-hidden="true"
        >
          <div className="thumb-shot">
            <Still image={fix.before} priority={priority ? "high" : "low"} />
          </div>
          <div className="thumb-wipe">
            <Still image={fix.after} priority={priority ? "auto" : "low"} />
          </div>
          <span className="thumb-label thumb-label-before">Before</span>
          <span className="thumb-label thumb-label-after">After</span>
        </div>
      </Link>
    </li>
  );
}

// While there are few fixes, each one shows both screens at a readable size.
function LargeFixCard({ fix, priority }: { fix: Fix; priority?: boolean }) {
  return (
    <li className="card card-large">
      <ProductName fix={fix} />
      <Link href={`/${fix.slug}`} className="card-link">
        <CardText fix={fix} />
        <div className="pair" data-testid="card-pair" aria-hidden="true">
          <div>
            <span className="compare-label">Before</span>
            <Still image={fix.before} priority={priority ? "high" : "low"} />
          </div>
          <div>
            <span className="compare-label">After</span>
            <Still image={fix.after} priority={priority ? "auto" : "low"} />
          </div>
        </div>
      </Link>
    </li>
  );
}

function EmptyFixes({
  searchMiss,
  suggestions,
  onSuggest,
}: {
  searchMiss: boolean;
  suggestions: readonly FilterSuggestion[];
  onSuggest: (suggestion: FilterSuggestion) => void;
}) {
  return (
    <div className="empty">
      <p>{searchMiss ? "Nothing matches this search." : "Nothing matches these filters."}</p>
      {suggestions.length > 0 ? (
        <>
          <p className="empty-lead">Try one of these instead</p>
          <div className="chips" role="group" aria-label="Suggested filters">
            {suggestions.map((item) => (
              <button
                key={`${item.group}-${item.id}`}
                type="button"
                className="chip"
                aria-label={`${item.label} ${item.count}`}
                onClick={() => onSuggest(item)}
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

function Results({
  items,
  searchMiss,
  suggestions,
  onSuggest,
}: {
  items: readonly Fix[];
  searchMiss: boolean;
  suggestions: readonly FilterSuggestion[];
  onSuggest: (suggestion: FilterSuggestion) => void;
}) {
  return (
    <div aria-live="polite">
      <p className="count">{fixCountLabel(items.length)}</p>
      {items.length === 0 ? (
        <EmptyFixes searchMiss={searchMiss} suggestions={suggestions} onSuggest={onSuggest} />
      ) : (
        <ul className="cards">
          {items.map((fix, index) => (
            <FixCard key={fix.slug} fix={fix} priority={index === 0} />
          ))}
        </ul>
      )}
    </div>
  );
}

function HomeTools({
  query,
  filters,
  onQuery,
  onSearchFocus,
  onSearchBlur,
  onToggle,
  onReset,
}: {
  query: string;
  filters: Filters;
  onQuery: (value: string) => void;
  onSearchFocus?: () => void;
  onSearchBlur?: () => void;
  onToggle: (group: FilterGroup, id: string) => void;
  onReset: () => void;
}) {
  const productCounts = productFilterCounts(fixes, filters, query);
  const problemCounts = problemFilterCounts(fixes, filters, query);
  return (
    <>
      <QuickSearch
        id="fix-search"
        value={query}
        onChange={onQuery}
        onFocus={onSearchFocus}
        onBlur={onSearchBlur}
        placeholder="Product or problem"
      />
      <FilterBar
        filters={filters}
        productCounts={productCounts}
        problemCounts={problemCounts}
        onToggle={onToggle}
      />
      {filtersAreActive(filters, query) ? (
        <button type="button" className="text-button reset-filters" onClick={onReset}>
          Reset filters
        </button>
      ) : null}
    </>
  );
}

function FixShowcase() {
  return (
    <ul className="cards cards-large">
      {fixes.map((fix, index) => (
        <LargeFixCard key={fix.slug} fix={fix} priority={index === 0} />
      ))}
    </ul>
  );
}

export function UnfilteredHome() {
  if (!hasEnoughToFilter(fixes.length)) return <FixShowcase />;
  return (
    <>
      <HomeTools
        query=""
        filters={emptyFilters}
        onQuery={() => {}}
        onToggle={() => {}}
        onReset={() => {}}
      />
      <Results
        items={fixes}
        searchMiss={false}
        suggestions={[]}
        onSuggest={() => {}}
      />
    </>
  );
}

export function FixBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = parseFilterQuery(searchParams);
  const urlQuery = parseSearchQuery(searchParams);
  const [query, setQuery] = useState(urlQuery);
  const [typing, setTyping] = useState(false);
  const [seenUrlQuery, setSeenUrlQuery] = useState(urlQuery);
  if (urlQuery !== seenUrlQuery) {
    setSeenUrlQuery(urlQuery);
    if (!typing) setQuery(urlQuery);
  }
  // A link with filters or a search still opens the filtered list, whatever the number of fixes.
  // The controls then stay for the visit, so clearing them does not pull the field from under the cursor.
  const [browsing, setBrowsing] = useState(false);
  if (!browsing && filtersAreActive(filters, urlQuery)) setBrowsing(true);
  const shown = filterFixes(fixes, filters, query);
  const searchHits = filterFixes(fixes, emptyFilters, query);
  const searchMiss = query.trim().length > 0 && searchHits.length === 0;
  const suggestions =
    shown.length === 0
      ? suggestedFixFilters(fixes, query).filter((item) =>
          item.group === "product"
            ? isProductId(item.id) && !filters.products.includes(item.id)
            : isProblemId(item.id) && !filters.problems.includes(item.id),
        )
      : [];

  function write(nextFilters: Filters, nextQuery: string) {
    router.replace(filterPath(nextFilters, nextQuery), { scroll: false });
  }

  function onQuery(value: string) {
    setQuery(value);
    write(filters, value);
  }

  function onToggle(group: FilterGroup, id: string) {
    write(toggleFilter(filters, group, id), query);
  }

  function onSuggest(suggestion: FilterSuggestion) {
    write(filtersFromSuggestion(suggestion), query);
  }

  function reset() {
    setQuery("");
    setTyping(false);
    write(emptyFilters, "");
  }

  if (!browsing && !hasEnoughToFilter(fixes.length)) return <FixShowcase />;

  return (
    <>
      <HomeTools
        query={query}
        filters={filters}
        onQuery={onQuery}
        onSearchFocus={() => setTyping(true)}
        onSearchBlur={() => setTyping(false)}
        onToggle={onToggle}
        onReset={reset}
      />
      <Results
        items={shown}
        searchMiss={searchMiss}
        suggestions={suggestions}
        onSuggest={onSuggest}
      />
    </>
  );
}
