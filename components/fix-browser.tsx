"use client";

import Link from "next/link";
import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { fixes, tagLabels } from "@/content/fixes";
import type { Fix, FixImage } from "@/content/types";
import { PROBLEM_TYPES, PRODUCT_TYPES } from "@/content/types";
import {
  buildFilterQuery,
  emptyFilters,
  filterFixes,
  fixCountLabel,
  parseFilterQuery,
  toggleFilter,
  type FilterGroup,
  type Filters,
} from "@/lib/filters";

function FilterBar({
  filters,
  onToggle,
}: {
  filters: Filters;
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
              className="chip"
              aria-pressed={filters.products.includes(item.id)}
              onClick={() => onToggle("product", item.id)}
            >
              {item.label}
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
              className="chip"
              aria-pressed={filters.problems.includes(item.id)}
              onClick={() => onToggle("problem", item.id)}
            >
              {item.label}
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
        <div>
          <h2 className="card-title">{fix.title}</h2>
          <p className="problem">{fix.annoyance}</p>
          <ul className="tags">
            {tagLabels(fix).map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ul>
        </div>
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

function Results({ items }: { items: readonly Fix[] }) {
  return (
    <div aria-live="polite">
      <p className="count">{fixCountLabel(items.length)}</p>
      {items.length === 0 ? (
        <div className="empty">
          <p>Nothing matches these filters.</p>
        </div>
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

export function UnfilteredHome() {
  return (
    <>
      <FilterBar filters={emptyFilters} onToggle={() => {}} />
      <Results items={fixes} />
    </>
  );
}

export function FixBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = parseFilterQuery(searchParams);
  const shown = filterFixes(fixes, filters);

  function onToggle(group: FilterGroup, id: string) {
    const next = toggleFilter(filters, group, id);
    const query = buildFilterQuery(next);
    router.replace(query ? `/?${query}` : "/", { scroll: false });
  }

  function clear() {
    router.replace("/", { scroll: false });
  }

  return (
    <>
      <FilterBar filters={filters} onToggle={onToggle} />
      <div aria-live="polite">
        <p className="count">{fixCountLabel(shown.length)}</p>
        {shown.length === 0 ? (
          <div className="empty">
            <p>Nothing matches these filters.</p>
            <button type="button" className="text-button" onClick={clear}>
              Clear filters
            </button>
          </div>
        ) : (
          <ul className="cards">
            {shown.map((fix, index) => (
              <FixCard key={fix.slug} fix={fix} priority={index === 0} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
