import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">404</p>
      <h1 className="mt-3 text-4xl font-bold text-ink">Page not found</h1>
      <p className="mt-3 text-slate-600">
        The page you requested does not exist or has moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-xl bg-brand px-6 text-sm font-semibold text-white transition hover:bg-brand-hover"
        >
          Back to Home
        </Link>
        <Link
          to="/products"
          className="inline-flex h-11 items-center rounded-xl border border-line bg-white px-6 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
