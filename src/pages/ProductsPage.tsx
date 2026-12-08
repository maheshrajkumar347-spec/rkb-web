import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CATALOG_BRUSHES,
  FILTER_GROUPS,
  filterAndSortProducts,
  getFilterCounts,
} from '../data/catalog';
import { ProductCard } from '../components/common/ProductCard';
import type { FilterGroup, FilterKey, FilterState, SortOption } from '../types';

function FilterSection({
  group,
  selected,
  onToggle,
  filterTerm,
}: {
  group: FilterGroup;
  selected: FilterState;
  onToggle: (key: FilterKey, value: string) => void;
  filterTerm: string;
}) {
  const [expanded, setExpanded] = useState(
    ['industry', 'category', 'material'].includes(group.key),
  );
  const options = getFilterCounts(group).filter(([value]) =>
    value.toLowerCase().includes(filterTerm),
  );
  const selectedCount = (selected[group.key] ?? []).length;

  if (filterTerm && options.length === 0) return null;

  const isOpen = expanded || Boolean(filterTerm);

  return (
    <div className="border-b border-line py-3 last:border-b-0">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-2 text-sm font-semibold text-ink"
      >
        <span className="flex items-center gap-2">
          {group.label}
          {selectedCount > 0 && (
            <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-xs font-bold text-white">
              {selectedCount}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-600 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <ul className="mt-3 max-h-56 space-y-1.5 overflow-auto pr-1">
          {options.map(([value, count]) => {
            const checked = (selected[group.key] ?? []).includes(value);
            return (
              <li key={value}>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-sm text-slate-600 transition hover:bg-surface">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(group.key, value)}
                    className="h-4 w-4 rounded accent-brand"
                  />
                  <span className="flex-1">{value}</span>
                  <span className="text-xs font-semibold text-slate-600">{count}</span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');
  const initialIndustry = searchParams.get('industry');
  const initialApplication = searchParams.get('application');
  const initialQuery = searchParams.get('q') ?? '';

  const [filters, setFilters] = useState<FilterState>(() => ({
    ...(initialCategory ? { category: [initialCategory] } : {}),
    ...(initialIndustry ? { industry: [initialIndustry] } : {}),
    ...(initialApplication ? { application: [initialApplication] } : {}),
  }));
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(12);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [filterSearch, setFilterSearch] = useState('');

  useEffect(() => {
    setFilters({
      ...(initialCategory ? { category: [initialCategory] } : {}),
      ...(initialIndustry ? { industry: [initialIndustry] } : {}),
      ...(initialApplication ? { application: [initialApplication] } : {}),
    });
    setQuery(initialQuery);
    setVisibleCount(12);
  }, [initialCategory, initialIndustry, initialApplication, initialQuery]);

  const results = useMemo(
    () => filterAndSortProducts(filters, query, sort),
    [filters, query, sort],
  );

  const activeChips = (Object.entries(filters) as [FilterKey, string[] | undefined][]).flatMap(
    ([key, values]) => (values ?? []).map((val) => ({ key, value: val })),
  );

  const hasFilters = activeChips.length > 0;

  function toggleFilter(key: FilterKey, value: string) {
    setVisibleCount(12);
    setFilters((prev) => {
      const current = prev[key] ?? [];
      const nextValues = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      const next = { ...prev, [key]: nextValues };
      // Keep URL industry param in sync when toggling single industry
      if (key === 'industry') {
        const nextParams = new URLSearchParams(searchParams);
        if (nextValues.length === 1) {
          nextParams.set('industry', nextValues[0]);
        } else {
          nextParams.delete('industry');
        }
        setSearchParams(nextParams, { replace: true });
      }
      return next;
    });
  }

  function clearAll() {
    setFilters({});
    setQuery('');
    setVisibleCount(12);
    if (searchParams.toString()) {
      setSearchParams({});
    }
  }

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            Catalogue
          </p>
          <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">
            Precision <span className="text-brand">Catalogue</span>
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            {CATALOG_BRUSHES.length} unique industrial and customized brushes engineered for
            specific machines, materials and industries.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[288px_1fr]">
        <aside
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden'
          } self-start lg:sticky lg:top-[92px] lg:block`}
        >
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
              <input
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value.toLowerCase())}
                placeholder="Search filters"
                aria-label="Search filters"
                className="h-10 w-full rounded-xl border border-slate-300 bg-white pr-8 pl-9 text-sm font-medium text-ink placeholder:font-normal placeholder:text-slate-500 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
              {filterSearch && (
                <button
                  type="button"
                  aria-label="Clear filter search"
                  onClick={() => setFilterSearch('')}
                  className="absolute top-1/2 right-2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-slate-600 hover:bg-surface hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between pb-1">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-600">
                Filters
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-xs font-medium text-brand hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            {FILTER_GROUPS.map((group) => (
              <FilterSection
                key={group.key}
                group={group}
                selected={filters}
                onToggle={toggleFilter}
                filterTerm={filterSearch}
              />
            ))}
          </div>
        </aside>

        <section>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-600" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(12);
                }}
                placeholder="Search the catalogue"
                aria-label="Search the catalogue"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white pr-9 pl-10 text-sm font-medium text-ink placeholder:font-normal placeholder:text-slate-500 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear catalogue search"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 right-2.5 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-slate-600 hover:bg-surface hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort products"
              className="h-11 rounded-xl border border-line bg-white px-4 text-sm text-ink outline-none focus:border-brand"
            >
              <option value="featured">Featured</option>
              <option value="popular">Popular</option>
              <option value="newest">Newest</option>
              <option value="az">A – Z</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm text-ink lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
            </button>
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-ink">
              {results.length} of {CATALOG_BRUSHES.length} products
            </span>

            {activeChips.map((chip) => {
              const label =
                FILTER_GROUPS.find((g) => g.key === chip.key)?.label ?? chip.key;
              return (
                <button
                  key={`${chip.key}-${chip.value}`}
                  type="button"
                  onClick={() => toggleFilter(chip.key, chip.value)}
                  className="inline-flex h-7 items-center gap-1 rounded-full bg-brand-soft px-3 text-xs font-medium text-brand hover:bg-[#D6E8FF]"
                >
                  {label}: {chip.value}
                  <X className="h-3 w-3" />
                </button>
              );
            })}

            {(hasFilters || query.trim()) && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-slate-700 underline hover:text-brand"
              >
                Clear all
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface py-20 text-center">
              <PackageSearch className="mx-auto h-10 w-10 text-slate-400" />
              <p className="mt-3 font-semibold text-ink">No products match these filters</p>
              <p className="mt-1 text-sm font-medium text-slate-600">
                Try removing a filter or searching another material.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 h-10 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.slice(0, visibleCount).map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          )}

          {visibleCount < results.length && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="h-11 rounded-xl border border-line bg-white px-8 font-semibold text-ink transition hover:border-brand hover:text-brand"
              >
                Load more ({results.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
