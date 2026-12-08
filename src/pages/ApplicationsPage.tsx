import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getApplicationCounts } from '../data/catalog';

export function ApplicationsPage() {
  const applications = getApplicationCounts();

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            Applications
          </p>
          <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">
            Find a brush by <span className="text-brand">what it does</span>
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Cleaning, polishing, deburring, conveyor cleaning, sweeping, sealing — choose the job
            and we will list the brushes built for it.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {applications.map(([name, count]) => (
          <Link
            key={name}
            to={`/products?application=${encodeURIComponent(name)}`}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-5 py-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:bg-brand-soft/50 hover:shadow-md"
          >
            <span>
              <span className="block font-medium text-ink transition group-hover:text-brand">
                {name}
              </span>
              <span className="block text-xs font-medium text-slate-600">
                {count} {count === 1 ? 'brush' : 'brushes'}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 text-slate-500 transition-colors group-hover:text-brand" />
          </Link>
        ))}
      </div>
    </div>
  );
}
