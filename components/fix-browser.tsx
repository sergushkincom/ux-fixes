"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { fixes } from "@/content/fixes";
import type { Fix } from "@/content/types";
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

function FixCard({ fix, priority }: { fix: Fix; priority?: boolean }) {
  return (
    <li className="card">
      <Link href={`/${fix.slug}`} className="card-link">
        <div>
          <p className="product">{fix.product}</p>
          <h2 className="card-title">{fix.title}</h2>
          <p className="problem">{fix.problem}</p>
        </div>
        <div className="thumb">
          <Image
            src={fix.after.src}
            alt=""
            fill
            sizes="144px"
            priority={priority}
          />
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
