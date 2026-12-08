import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, PackageSearch, Search, X } from 'lucide-react';
import { searchProducts } from '../../data/catalog';
import { ProductImage } from '../common/ProductImage';

const SEARCH_HISTORY_KEY = 'rk_searches';

function HighlightText({ text, query }: { text: string; query: string }) {
  const term = query.trim();
  if (!term) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(term.toLowerCase());
  if (idx === -1) return <>{text}</>;

  return (
    <Fragment>
      {text.slice(0, idx)}
      <mark className="rounded bg-brand-soft px-0.5 text-brand">
        {text.slice(idx, idx + term.length)}
      </mark>
      {text.slice(idx + term.length)}
    </Fragment>
  );
}

export function SearchBar({
  className = '',
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const blurTimerRef = useRef<number | null>(null);
  const navigate = useNavigate();

  const matches = searchProducts(query, 6);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
    };
  }, []);

  function saveSearch(term: string) {
    const clean = term.trim();
    if (!clean) return;
    setRecent((prev) => {
      const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
      try {
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function submitSearch(term: string) {
    const clean = term.trim();
    if (!clean) return;
    saveSearch(clean);
    setOpen(false);
    onNavigate?.();
    navigate(`/products?q=${encodeURIComponent(clean)}`);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    submitSearch(query);
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`relative ${className}`}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-600" />
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
          setOpen(true);
        }}
        onBlur={() => {
          blurTimerRef.current = window.setTimeout(() => setOpen(false), 160);
        }}
        aria-label="Search products"
        placeholder="Search brushes…"
        className="h-11 w-full rounded-xl border border-slate-300 bg-surface pr-9 pl-10 text-sm font-medium text-ink placeholder:font-normal placeholder:text-slate-500 outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
      />

      {query && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setQuery('');
            inputRef.current?.focus();
          }}
          className="absolute top-1/2 right-2.5 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-slate-600 transition hover:bg-white hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      {open && (
        <div className="absolute top-[52px] right-0 left-0 z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          {query.trim() ? (
            matches.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <PackageSearch className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-ink">
                  No brushes match &ldquo;{query}&rdquo;.
                </p>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  Try a material, industry or brush type.
                </p>
              </div>
            ) : (
              <div className="py-1">
                {matches.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/products/${item.slug}`}
                    onMouseDown={() => {
                      saveSearch(query);
                      setOpen(false);
                      onNavigate?.();
                    }}
                    className="flex items-center gap-3 px-3 py-2 transition hover:bg-surface"
                  >
                    <ProductImage
                      src={item.img}
                      alt=""
                      loading="lazy"
                      className="h-11 w-11 shrink-0 rounded-lg bg-surface object-contain p-1"
                    />
                    <span className="min-w-0 text-sm">
                      <span className="block truncate font-semibold text-ink">
                        <HighlightText text={item.name} query={query} />
                      </span>
                      <span className="block truncate text-xs font-medium text-slate-600">
                        <HighlightText text={item.category} query={query} />
                      </span>
                    </span>
                  </Link>
                ))}
                <button
                  type="button"
                  onMouseDown={() => submitSearch(query)}
                  className="w-full border-t border-line px-3 py-2.5 text-left text-xs font-semibold text-brand transition hover:bg-brand-soft"
                >
                  See all results for &ldquo;{query}&rdquo;
                </button>
              </div>
            )
          ) : (
            <div className="p-3">
              {recent.length === 0 ? (
                <p className="px-1 py-2 text-xs font-medium text-slate-700">
                  Try &ldquo;nylon roller&rdquo;, &ldquo;wire wheel&rdquo; or &ldquo;conveyor&rdquo;.
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between px-1 pb-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Recent searches
                    </p>
                    <button
                      type="button"
                      onMouseDown={() => {
                        setRecent([]);
                        localStorage.removeItem(SEARCH_HISTORY_KEY);
                      }}
                      className="text-xs font-semibold text-slate-600 hover:text-brand"
                    >
                      Clear
                    </button>
                  </div>
                  {recent.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onMouseDown={() => submitSearch(term)}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-600 transition hover:bg-surface"
                    >
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {term}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </form>
  );
}
