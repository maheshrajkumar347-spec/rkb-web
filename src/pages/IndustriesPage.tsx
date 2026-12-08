import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Layers, X } from 'lucide-react';
import {
  CATALOG_BRUSHES,
  getBrushesByIndustry,
  INDUSTRIES,
  normalizeIndustry,
} from '../data/catalog';
import { ProductCard } from '../components/common/ProductCard';

export function IndustriesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawIndustry = searchParams.get('industry');
  const selectedIndustry = rawIndustry ? normalizeIndustry(rawIndustry) : '';

  const activeInfo = selectedIndustry
    ? INDUSTRIES.find((i) => i.name.toLowerCase() === selectedIndustry.toLowerCase())
    : undefined;

  const filteredBrushes = activeInfo
    ? getBrushesByIndustry(activeInfo.name)
    : [];

  function selectIndustry(name: string) {
    if (!name) {
      setSearchParams({}, { replace: true });
      return;
    }
    setSearchParams({ industry: name }, { replace: true });
  }

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            Industries
          </p>
          <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">
            Brushes for every <span className="text-brand">production floor</span>
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Select any industry below to inspect only the unique brushes mapped to that sector,
            with live counts computed directly from our deduplicated catalogue.
          </p>

          {/* Reactive Industry Selector Pills */}
          <div className="mt-7 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => selectIndustry('')}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition ${
                !activeInfo
                  ? 'border-brand bg-brand text-white shadow-sm'
                  : 'border-line bg-white text-slate-600 hover:border-brand hover:text-brand'
              }`}
            >
              All Industries ({CATALOG_BRUSHES.length})
            </button>

            {INDUSTRIES.map((industry) => {
              const isSelected = activeInfo?.name === industry.name;
              return (
                <button
                  key={industry.name}
                  type="button"
                  onClick={() => selectIndustry(industry.name)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition ${
                    isSelected
                      ? 'border-brand bg-brand text-white shadow-sm'
                      : 'border-line bg-white text-slate-600 hover:border-brand hover:text-brand'
                  }`}
                >
                  <span>{industry.name}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-surface font-semibold text-slate-700'
                    }`}
                  >
                    {industry.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        {activeInfo ? (
          <div>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-border bg-brand-soft p-6">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
                  <Layers className="h-4 w-4" />
                  <span>
                    {filteredBrushes.length}{' '}
                    {filteredBrushes.length === 1 ? 'brush' : 'brushes'} in {activeInfo.name}
                  </span>
                </div>
                <h2 className="mt-1.5 text-2xl font-bold text-ink">{activeInfo.name}</h2>
                <p className="mt-1 text-sm text-slate-600">{activeInfo.description}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/products?industry=${encodeURIComponent(activeInfo.name)}`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover"
                >
                  Open in Catalogue <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => selectIndustry('')}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-4 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
                >
                  <X className="h-4 w-4" /> All Industries
                </button>
              </div>
            </div>

            <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredBrushes.map((brush) => (
                <ProductCard key={brush.slug} product={brush} />
              ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map((industry) => (
              <div
                key={industry.name}
                className="flex flex-col rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/60 hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-ink">{industry.name}</h2>
                  <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand">
                    {industry.count} {industry.count === 1 ? 'brush' : 'brushes'}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-slate-700">{industry.description}</p>

                <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                  {industry.suggest.map((item) => (
                    <li key={item} className="flex gap-1.5">
                      <span className="text-brand">•</span>
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                  <button
                    type="button"
                    onClick={() => selectIndustry(industry.name)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-all hover:gap-2.5"
                  >
                    Filter brushes <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    to={`/products?industry=${encodeURIComponent(industry.name)}`}
                    className="text-xs font-semibold text-slate-700 hover:text-brand hover:underline"
                  >
                    In catalogue →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
